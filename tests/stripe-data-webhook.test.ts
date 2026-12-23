import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  createAdminClient: vi.fn(),
  decryptStripeToken: vi.fn(),
  getStripeConfig: vi.fn(),
  stripeClient: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.createAdminClient }))
vi.mock("@/lib/stripe", () => ({
  decryptStripeToken: mocks.decryptStripeToken,
  encryptStripeToken: vi.fn(),
  getStripeConfig: mocks.getStripeConfig,
  stripeClient: mocks.stripeClient,
}))

import { fetchStripeInvoices, ingestStripeChargeTransactions } from "@/lib/stripe-data"

describe("Stripe Connect webhook transaction ingestion", () => {
  const connectionQuery = {
    eq: vi.fn(),
    maybeSingle: vi.fn(),
    select: vi.fn(),
  }
  const transactionUpsert = vi.fn()
  const chargeBalanceTransaction = {
    id: "txn_charge",
    type: "charge",
    amount: 1000,
    fee: 59,
    net: 941,
    currency: "usd",
    status: "available",
    available_on: 200,
    created: 100,
    description: "Test payment",
    source: "ch_test",
  }
  const refundBalanceTransaction = {
    ...chargeBalanceTransaction,
    id: "txn_refund",
    type: "refund",
    amount: -400,
    fee: 0,
    net: -400,
    source: "re_test",
  }
  const stripe = {
    balanceTransactions: { retrieve: vi.fn() },
    charges: { retrieve: vi.fn() },
    invoices: { list: vi.fn() },
    refunds: { list: vi.fn() },
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getStripeConfig.mockReturnValue({
      clientId: "ca_test",
      clientSecret: "secret",
      encryptionKey: new Uint8Array(32),
    })
    mocks.decryptStripeToken.mockReturnValue("access-token")

    connectionQuery.select.mockReturnValue(connectionQuery)
    connectionQuery.eq.mockReturnValue(connectionQuery)
    connectionQuery.maybeSingle.mockResolvedValue({
      data: {
        user_id: "user_test",
        stripe_account_id: "acct_test",
        access_token_encrypted: "encrypted",
        livemode: true,
      },
      error: null,
    })
    transactionUpsert.mockResolvedValue({ error: null })
    mocks.createAdminClient.mockReturnValue({
      from: vi.fn((table: string) =>
        table === "stripe_connections"
          ? connectionQuery
          : { upsert: transactionUpsert }
      ),
    })

    stripe.charges.retrieve.mockResolvedValue({
      id: "ch_test",
      balance_transaction: "txn_charge",
    })
    stripe.balanceTransactions.retrieve.mockResolvedValue(chargeBalanceTransaction)
    stripe.refunds.list.mockResolvedValue({
      data: [{ id: "re_test", balance_transaction: refundBalanceTransaction }],
      has_more: false,
    })
    stripe.invoices.list.mockResolvedValue({
      object: "list",
      data: [{ id: "in_test", amount_paid: 2000, status: "paid" }],
      has_more: true,
      url: "/v1/invoices",
    })
    mocks.stripeClient.mockReturnValue(stripe)
  })

  it("lists invoices using the connected account's saved OAuth token", async () => {
    const result = await fetchStripeInvoices("user_test", {
      limit: 25,
      startingAfter: "in_cursor",
    })

    expect(stripe.invoices.list).toHaveBeenCalledWith({
      limit: 25,
      starting_after: "in_cursor",
    })
    expect(result).toMatchObject({
      object: "list",
      data: [{ id: "in_test", amount_paid: 2000, status: "paid" }],
      has_more: true,
      url: "/v1/invoices",
    })
  })

  it("stores the charge and refund ledger transactions idempotently", async () => {
    const result = await ingestStripeChargeTransactions({
      accountId: "acct_test",
      livemode: true,
      chargeId: "ch_test",
      includeRefunds: true,
    })

    expect(result).toEqual({ imported: 2, ignored: false })
    expect(transactionUpsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          user_id: "user_test",
          stripe_account_id: "acct_test",
          stripe_transaction_id: "txn_charge",
          fee: 59,
          net: 941,
        }),
        expect.objectContaining({
          user_id: "user_test",
          stripe_account_id: "acct_test",
          stripe_transaction_id: "txn_refund",
          net: -400,
        }),
      ]),
      { onConflict: "user_id,stripe_transaction_id" }
    )
  })

  it("does not import events whose live/test mode differs from the saved connection", async () => {
    connectionQuery.maybeSingle.mockResolvedValue({
      data: {
        user_id: "user_test",
        stripe_account_id: "acct_test",
        access_token_encrypted: "encrypted",
        livemode: false,
      },
      error: null,
    })

    const result = await ingestStripeChargeTransactions({
      accountId: "acct_test",
      livemode: true,
      chargeId: "ch_test",
    })

    expect(result).toEqual({ imported: 0, ignored: true })
    expect(mocks.stripeClient).not.toHaveBeenCalled()
    expect(transactionUpsert).not.toHaveBeenCalled()
  })
})
