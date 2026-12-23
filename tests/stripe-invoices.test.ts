import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  fetchStripeInvoices: vi.fn(),
  requireUser: vi.fn(),
}))

vi.mock("@/lib/creator-data", () => ({ requireUser: mocks.requireUser }))
vi.mock("@/lib/stripe-data", () => ({ fetchStripeInvoices: mocks.fetchStripeInvoices }))

import { GET } from "@/app/api/stripe/invoices/route"

describe("Stripe invoices endpoint", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireUser.mockResolvedValue({ user: { id: "user_test" } })
    mocks.fetchStripeInvoices.mockResolvedValue({
      object: "list",
      data: [
        {
          id: "in_test",
          amount_paid: 2000,
          currency: "usd",
          customer_email: "customer@example.com",
          status: "paid",
        },
      ],
      has_more: false,
      url: "/v1/invoices",
    })
  })

  it("returns Stripe's paginated invoice-list shape and caps the requested page size", async () => {
    const response = await GET(
      new Request("https://example.test/api/stripe/invoices?limit=500&starting_after=in_cursor")
    )

    expect(response.status).toBe(200)
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    expect(await response.json()).toMatchObject({
      object: "list",
      data: [{ id: "in_test", amount_paid: 2000, status: "paid" }],
      has_more: false,
      url: "/v1/invoices",
    })
    expect(mocks.fetchStripeInvoices).toHaveBeenCalledWith("user_test", {
      limit: 100,
      startingAfter: "in_cursor",
    })
  })

  it("rejects a cursor that is not an invoice ID", async () => {
    const response = await GET(
      new Request("https://example.test/api/stripe/invoices?starting_after=ch_not_invoice")
    )

    expect(response.status).toBe(400)
    expect(mocks.fetchStripeInvoices).not.toHaveBeenCalled()
  })
})
