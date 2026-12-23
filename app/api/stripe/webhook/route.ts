import { NextResponse } from "next/server"
import type Stripe from "stripe"
import { ingestFinancialAccount } from "@/lib/financial-connections"
import { platformStripe } from "@/lib/stripe"
import { ingestStripeChargeTransactions, ingestStripeRefundTransaction } from "@/lib/stripe-data"

export async function POST(request: Request) {
  const stripe = platformStripe()
  const secrets = [
    process.env.STRIPE_WEBHOOK_SECRET?.trim(),
    process.env.STRIPE_CONNECT_WEBHOOK_SECRET?.trim(),
  ].filter((secret): secret is string => Boolean(secret))
  if (!stripe || secrets.length === 0) {
    return NextResponse.json({ error: "Stripe webhooks are not configured." }, { status: 503 })
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 })

  const payload = await request.text()
  let event: Stripe.Event | null = null
  let verificationError: unknown
  for (const secret of new Set(secrets)) {
    try {
      event = stripe.webhooks.constructEvent(payload, signature, secret)
      break
    } catch (error) {
      verificationError = error
    }
  }
  if (!event) {
    console.error("Stripe webhook signature failed", verificationError)
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 })
  }

  if (
    event.type === "financial_connections.account.refreshed_balance" ||
    event.type === "financial_connections.account.refreshed_transactions"
  ) {
    const account = event.data.object as Stripe.FinancialConnections.Account
    try {
      await ingestFinancialAccount(account.id, false)
    } catch (error) {
      console.error("Financial Connections webhook ingest failed", error)
      return NextResponse.json({ error: "Could not store the bank refresh." }, { status: 500 })
    }
  }

  if (
    event.account &&
    (event.type === "payment_intent.succeeded" || event.type === "charge.refunded")
  ) {
    const object = event.data.object
    let chargeId: string | null
    if (event.type === "payment_intent.succeeded") {
      const latestCharge = (object as Stripe.PaymentIntent).latest_charge
      chargeId = typeof latestCharge === "string" ? latestCharge : latestCharge?.id ?? null
    } else {
      chargeId = (object as Stripe.Charge).id
    }

    if (!chargeId) {
      console.error("Stripe payment event did not include a charge", { eventId: event.id })
      return NextResponse.json({ error: "Stripe payment charge is not available yet." }, { status: 500 })
    }

    try {
      await ingestStripeChargeTransactions({
        accountId: event.account,
        livemode: event.livemode,
        chargeId,
        includeRefunds: event.type === "charge.refunded",
      })
    } catch (error) {
      console.error("Connected Stripe payment ingest failed", error)
      return NextResponse.json({ error: "Could not store the Stripe payment." }, { status: 500 })
    }
  }

  if (event.account && event.type === "refund.updated") {
    const refund = event.data.object as Stripe.Refund
    try {
      await ingestStripeRefundTransaction({
        accountId: event.account,
        livemode: event.livemode,
        refundId: refund.id,
      })
    } catch (error) {
      console.error("Connected Stripe refund ingest failed", error)
      return NextResponse.json({ error: "Could not store the Stripe refund." }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
