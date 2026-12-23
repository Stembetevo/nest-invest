import { NextResponse } from "next/server"
import { requireUser } from "@/lib/creator-data"
import { fetchStripeInvoices } from "@/lib/stripe-data"

export async function GET(request: Request) {
  try {
    const { user } = await requireUser("/dashboard")
    const params = new URL(request.url).searchParams
    const value = Number(params.get("limit") ?? 25)
    const limit = Number.isFinite(value) ? Math.min(100, Math.max(1, Math.floor(value))) : 25
    const startingAfter = params.get("starting_after") || undefined

    if (startingAfter && !/^in_[A-Za-z0-9_]+$/.test(startingAfter)) {
      return NextResponse.json({ error: "The invoice cursor is invalid." }, { status: 400 })
    }

    const invoices = await fetchStripeInvoices(user.id, { limit, startingAfter })
    return NextResponse.json(invoices, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Stripe invoice lookup failed", error)
    return NextResponse.json({ error: "We couldn’t load Stripe invoices." }, { status: 500 })
  }
}
