"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
type Invoice = {
  id: string
  amount_due: number
  amount_paid: number
  currency: string
  customer_email: string | null
  customer_name: string | null
  created: number
  description: string | null
  hosted_invoice_url?: string | null
  invoice_pdf?: string | null
  number: string | null
  status: string | null
}
type InvoicePayload = { data?: Invoice[]; has_more?: boolean; error?: string }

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
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [invoiceHasMore, setInvoiceHasMore] = useState(false)
  const [invoiceLoading, setInvoiceLoading] = useState(false)
  const [invoiceError, setInvoiceError] = useState("")

  const loadHistory = useCallback(async () => {
    const params = new URLSearchParams({ limit: "100" })
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    const response = await fetch(`/api/stripe/transactions?${params}`, { cache: "no-store" })
    const payload = (await response.json()) as HistoryPayload
    if (!response.ok) throw new Error(payload.error ?? "Could not load Stripe transaction history.")
    setTransactions(payload.data ?? [])
    setSummary(payload.summary ?? { in: 0, out: 0 })
  }, [from, to])

  const loadInvoices = useCallback(async (startingAfter?: string, append = false) => {
    setInvoiceLoading(true)
    try {
      const params = new URLSearchParams({ limit: "25" })
      if (startingAfter) params.set("starting_after", startingAfter)
      const response = await fetch(`/api/stripe/invoices?${params}`, { cache: "no-store" })
      const payload = (await response.json()) as InvoicePayload
      if (!response.ok) throw new Error(payload.error ?? "Could not load Stripe invoices.")

      const page = payload.data ?? []
      setInvoices((current) => {
        if (append) {
          const currentIds = new Set(current.map((invoice) => invoice.id))
          return [...current, ...page.filter((invoice) => !currentIds.has(invoice.id))]
        }
        const pageIds = new Set(page.map((invoice) => invoice.id))
        return [...page, ...current.filter((invoice) => !pageIds.has(invoice.id))]
      })
      setInvoiceHasMore(payload.has_more ?? false)
      setInvoiceError("")
    } catch (error: unknown) {
      setInvoiceError(error instanceof Error ? error.message : "Could not load Stripe invoices.")
    } finally {
      setInvoiceLoading(false)
    }
  }, [])

  const loadHistoryRef = useRef(loadHistory)
  const loadInvoicesRef = useRef(loadInvoices)

  useEffect(() => {
    loadHistoryRef.current = loadHistory
  }, [loadHistory])

  useEffect(() => {
    loadInvoicesRef.current = loadInvoices
  }, [loadInvoices])

  useEffect(() => {
    if (!connected) return

    const refresh = () => {
      loadHistoryRef.current().catch((error: unknown) => {
        setStatus("error")
        setMessage(error instanceof Error ? error.message : "Could not load Stripe transaction history.")
      })
      void loadInvoicesRef.current()
    }
    refresh()
    const interval = window.setInterval(refresh, 30_000)
    return () => window.clearInterval(interval)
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
        title="Stripe history"
        body="Connect Stripe to view invoices and track payments from your account."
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
      <Tabs defaultValue="invoices" className="space-y-3">
        <TabsList aria-label="Stripe history">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices" className="space-y-3">
          {invoiceError ? (
            <div className="flex flex-wrap items-center gap-2">
              <Status tone="error">{invoiceError}</Status>
              <Button type="button" variant="outline" size="sm" onClick={() => void loadInvoices()}>
                Try again
              </Button>
            </div>
          ) : null}
          {invoices.length ? (
            <div className="max-h-80 overflow-auto rounded-2xl border border-white/10">
              <ul className="divide-y divide-white/10">
                {invoices.map((invoice) => {
                  const amount = invoice.status === "paid" ? invoice.amount_paid : invoice.amount_due
                  const customer = invoice.customer_email ?? invoice.customer_name ?? "Customer"
                  return (
                    <li key={invoice.id} className="flex items-start justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{invoice.number ?? invoice.id}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {masked ? "••••••" : customer}
                          {" · "}
                          {new Date(invoice.created * 1000).toLocaleDateString()}
                          {" · "}
                          {invoice.status ?? "draft"}
                        </p>
                        {invoice.description ? (
                          <p className="mt-1 truncate text-xs text-muted-foreground">{invoice.description}</p>
                        ) : null}
                        <div className="mt-1 flex gap-3 text-xs">
                          {invoice.hosted_invoice_url ? (
                            <a href={invoice.hosted_invoice_url} target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] hover:underline">
                              View invoice
                            </a>
                          ) : null}
                          {invoice.invoice_pdf ? (
                            <a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] hover:underline">
                              PDF
                            </a>
                          ) : null}
                        </div>
                      </div>
                      <p className="figure shrink-0 text-right text-sm font-medium">
                        {formatAmount(amount, invoice.currency, masked)}
                        <span className="mt-0.5 block text-[0.62rem] font-normal text-muted-foreground">
                          {invoice.status === "paid" ? "Paid" : "Due"}
                        </span>
                      </p>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : (
            <Status tone="info">
              {invoiceLoading ? "Loading invoices…" : "No Stripe invoices found."}
            </Status>
          )}
          {invoiceHasMore ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={invoiceLoading}
              onClick={() => {
                const cursor = invoices[invoices.length - 1]?.id
                if (cursor) void loadInvoices(cursor, true)
              }}
            >
              {invoiceLoading ? "Loading…" : "Load more invoices"}
            </Button>
          ) : null}
        </TabsContent>
        <TabsContent value="transactions" className="space-y-4">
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
        </TabsContent>
      </Tabs>
    </div>
  )
}
