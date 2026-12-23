import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const mocks = vi.hoisted(() => ({
  getStripeConfig: vi.fn(),
  requireUser: vi.fn(),
  stripeRedirectUri: vi.fn(),
}))

vi.mock("@/lib/creator-data", () => ({ requireUser: mocks.requireUser }))
vi.mock("@/lib/stripe", () => ({
  getStripeConfig: mocks.getStripeConfig,
  stripeRedirectUri: mocks.stripeRedirectUri,
}))

import { GET } from "@/app/api/stripe/connect/route"

describe("Stripe Connect authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireUser.mockResolvedValue({ user: { id: "user_test" } })
    mocks.getStripeConfig.mockReturnValue({
      clientId: "ca_test",
      clientSecret: "secret",
      encryptionKey: new Uint8Array(32),
    })
    mocks.stripeRedirectUri.mockReturnValue("https://app.example/api/stripe/callback")
  })

  it("requests Stripe's supported Connect OAuth scope", async () => {
    const response = await GET(new NextRequest("https://app.example/api/stripe/connect"))
    const redirect = response.headers.get("location")

    expect(redirect).not.toBeNull()
    expect(new URL(redirect!).searchParams.get("scope")).toBe("read_write")
  })
})
