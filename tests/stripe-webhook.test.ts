import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  ingestFinancialAccount: vi.fn(),
  ingestStripeChargeTransactions: vi.fn(),
  ingestStripeRefundTransaction: vi.fn(),
  platformStripe: vi.fn(),
}))

vi.mock("@/lib/financial-connections", () => ({
  ingestFinancialAccount: mocks.ingestFinancialAccount,
}))
vi.mock("@/lib/stripe", () => ({ platformStripe: mocks.platformStripe }))
vi.mock("@/lib/stripe-data", () => ({
  ingestStripeChargeTransactions: mocks.ingestStripeChargeTransactions,
  ingestStripeRefundTransaction: mocks.ingestStripeRefundTransaction,
}))

import { POST } from "@/app/api/stripe/webhook/route"

describe("Stripe webhook route", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_platform")
    vi.stubEnv("STRIPE_CONNECT_WEBHOOK_SECRET", "whsec_connect")
    mocks.platformStripe.mockReturnValue({
      webhooks: { constructEvent: mocks.constructEvent },
    })
  })

  it("accepts a Connect webhook secret and ingests the connected account payment", async () => {
    mocks.constructEvent.mockImplementation(
      (_payload: string, _signature: string, secret: string) => {
        if (secret !== "whsec_connect") throw new Error("Signature mismatch")
        return {
          id: "evt_payment",
          type: "payment_intent.succeeded",
          account: "acct_test",
          livemode: true,
          data: { object: { id: "pi_test", latest_charge: "ch_test" } },
        }
      }
    )

    const response = await POST(
      new Request("https://example.test/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "signed" },
        body: '{"raw":"payload"}',
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.constructEvent).toHaveBeenLastCalledWith(
      '{"raw":"payload"}',
      "signed",
      "whsec_connect"
    )
    expect(mocks.ingestStripeChargeTransactions).toHaveBeenCalledWith({
      accountId: "acct_test",
      livemode: true,
      chargeId: "ch_test",
      includeRefunds: false,
    })
  })

  it("continues handling platform Financial Connections events", async () => {
    mocks.constructEvent.mockReturnValue({
      id: "evt_bank",
      type: "financial_connections.account.refreshed_balance",
      livemode: true,
      data: { object: { id: "fca_test" } },
    })

    const response = await POST(
      new Request("https://example.test/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "signed" },
        body: '{"raw":"payload"}',
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.ingestFinancialAccount).toHaveBeenCalledWith("fca_test", false)
  })

  it("reconciles connected-account refunds when their status changes", async () => {
    mocks.constructEvent.mockReturnValue({
      id: "evt_refund",
      type: "refund.updated",
      account: "acct_test",
      livemode: true,
      data: { object: { id: "re_test" } },
    })

    const response = await POST(
      new Request("https://example.test/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "signed" },
        body: '{"raw":"payload"}',
      })
    )

    expect(response.status).toBe(200)
    expect(mocks.ingestStripeRefundTransaction).toHaveBeenCalledWith({
      accountId: "acct_test",
      livemode: true,
      refundId: "re_test",
    })
  })
})
