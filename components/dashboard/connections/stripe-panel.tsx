"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { EmptyConnection, Ledger, MaskToggle, Metric, Status, type LedgerRow } from "./shared"

type Transaction = {
  stripe_transaction_id: string
  transaction_type: string
  amount: number
  fee: number
  net: number
  currency: string
  status: string
  available_on: string
  stripe_created_at: string
  description: string | null
}

type Summary = { in: number; out: number }
type HistoryPayload = { data?: Transaction[]; summary?: Summary; error?: string }

function formatAmount(amount: number, currency: string, masked: boolean) {
  if (masked) return "••••••"
  return new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2 }).format(amount / 100)
}

export function StripePanel({ connected, accountId }: { connected: boolean; accountId?: string }) {
  const [status, setStatus] = useState<"idle" | "syncing" | "done" | "error">("idle")
  const [message, setMessage] = useState("")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [summary, setSummary] = useState<Summary>({ in: 0, out: 0 })
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [masked, setMasked] = useState(false)

  const loadHistory = useCallback(async () => {
    const params = new URLSearchParams({ limit: "100" })
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    const response = await fetch(`/api/stripe/transactions?${params}`)
    const payload = (await response.json()) as HistoryPayload
    if (!response.ok) throw new Error(payload.error ?? "Could not load Stripe transaction history.")
    setTransactions(payload.data ?? [])
    setSummary(payload.summary ?? { in: 0, out: 0 })
  }, [from, to])

  useEffect(() => {
    if (!connected) return
    loadHistory().catch((error: unknown) => {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Could not load Stripe transaction history.")
    })
    // Load once on mount; date filters apply through the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected])

  async function sync() {
    setStatus("syncing")
    setMessage("")
    const response = await fetch("/api/stripe/sync", { method: "POST" })
    const payload = (await response.json()) as { imported?: number; currency?: string; error?: string }
    if (!response.ok) {
      setStatus("error")
      setMessage(payload.error ?? "We couldn’t sync Stripe transactions.")
      return
    }
    await loadHistory()
    setStatus("done")
    setMessage(`Imported ${payload.imported ?? 0} transactions${payload.currency ? ` (${payload.currency.toUpperCase()})` : ""}.`)
  }

  async function applyFilters() {
    try {
      await loadHistory()
      setMessage("")
    } catch (error: unknown) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Could not load Stripe transaction history.")
    }
  }

  if (!connected) {
    return (
      <EmptyConnection
        title="Stripe payouts"
        body="Connect Stripe to count card and international payouts toward your report."
        action={
          <Button asChild>
            <a href="/api/stripe/connect">Connect Stripe</a>
          </Button>
        }
      />
    )
  }

  const currency = transactions[0]?.currency ?? "usd"
  const rows: LedgerRow[] = transactions.map((t) => ({
    id: t.stripe_transaction_id,
    date: new Date(t.stripe_created_at).toLocaleDateString(),
    label: masked ? "••••••" : (t.description ?? t.transaction_type),
    amount: formatAmount(Math.abs(t.net), t.currency, masked),
    negative: t.net < 0,
  }))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="mono-label text-[0.62rem] text-muted-foreground">Account {accountId?.slice(0, 12)}…</p>
        <div className="flex gap-1">
          <MaskToggle masked={masked} onToggle={() => setMasked((v) => !v)} />
          <Button type="button" size="sm" onClick={sync} disabled={status === "syncing"}>
            {status === "syncing" ? "Syncing…" : "Sync"}
          </Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Metric label="Money in" value={formatAmount(summary.in, currency, masked)} />
        <Metric label="Money out" value={formatAmount(summary.out, currency, masked)} />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="mono-label text-[0.62rem] text-muted-foreground">
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 block h-9 rounded-lg border border-input bg-white/[0.03] px-2 text-sm font-sans tracking-normal text-foreground normal-case" />
        </label>
        <label className="mono-label text-[0.62rem] text-muted-foreground">
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 block h-9 rounded-lg border border-input bg-white/[0.03] px-2 text-sm font-sans tracking-normal text-foreground normal-case" />
        </label>
        <Button type="button" variant="outline" size="sm" className="h-9" onClick={applyFilters}>
          Apply dates
        </Button>
      </div>
      {message ? <Status tone={status === "error" ? "error" : "info"}>{message}</Status> : null}
      <Ledger rows={rows} empty="No synced transactions for this period. Sync Stripe to refresh." />
    </div>
  )
}
