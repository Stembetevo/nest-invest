"use client"

import { useEffect, useState } from "react"
import { loadStripe } from "@stripe/stripe-js"
import { Button } from "@/components/ui/button"
import type { BankAccountView, BankSnapshot } from "@/lib/bank-snapshot"
import { formatMinor, type CreditAssessment } from "@/lib/creditworthiness"
import { EmptyConnection, Ledger, MaskToggle, Metric, Status, type LedgerRow } from "./shared"

const VERDICT_LABEL: Record<CreditAssessment["verdict"], string> = {
  pending: "Still collecting",
  insufficient: "Not enough history",
  weak: "Weak",
  thin: "Thin",
  moderate: "Moderate",
  strong: "Strong",
}

function money(amount: number | null, currency: string | null, masked: boolean) {
  if (amount === null || !currency) return "—"
  if (masked) return "••••••"
  return formatMinor(amount, currency)
}

type Busy = "idle" | "loading" | "linking" | "syncing" | "error"

export function BankPanel() {
  const [snapshot, setSnapshot] = useState<BankSnapshot | null>(null)
  const [status, setStatus] = useState<Busy>("loading")
  const [message, setMessage] = useState("")
  const [masked, setMasked] = useState(true)

  // Read the linked accounts once, when the Bank tab first opens.
  useEffect(() => {
    let cancelled = false
    fetch("/api/stripe/financial-connections")
      .then(async (response) => {
        const payload = (await response.json()) as BankSnapshot & { error?: string }
        if (!response.ok) throw new Error(payload.error ?? "Could not load bank accounts.")
        if (!cancelled) {
          setSnapshot(payload)
          setStatus("idle")
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setStatus("error")
        setMessage(error instanceof Error ? error.message : "Could not load bank accounts.")
      })
    return () => {
      cancelled = true
    }
  }, [])

  // While the bank is still sending data, poll for a short while.
  const refreshPending = snapshot?.refreshPending ?? false
  useEffect(() => {
    if (!refreshPending) return
    let cancelled = false
    let attempts = 0
    const timer = window.setInterval(() => {
      attempts += 1
      if (attempts > 20) {
        window.clearInterval(timer)
        return
      }
      void fetch("/api/stripe/financial-connections")
        .then(async (response) => {
          const payload = (await response.json()) as BankSnapshot & { error?: string }
          if (!response.ok) throw new Error(payload.error ?? "Could not load bank accounts.")
          if (!cancelled) setSnapshot(payload)
        })
        .catch(() => undefined)
    }, 4000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [refreshPending])

  async function link() {
    setStatus("linking")
    setMessage("")
    try {
      const sessionResponse = await fetch("/api/stripe/financial-connections/session", { method: "POST" })
      const session = (await sessionResponse.json()) as {
        clientSecret?: string
        publishableKey?: string | null
        sessionId?: string
        error?: string
      }
      if (!sessionResponse.ok || !session.clientSecret || !session.publishableKey || !session.sessionId) {
        throw new Error(session.error ?? "Stripe did not start a bank-link session.")
      }
      const stripe = await loadStripe(session.publishableKey)
      if (!stripe) throw new Error("Stripe.js could not load.")
      const result = await stripe.collectFinancialConnectionsAccounts({ clientSecret: session.clientSecret })
      if (result.error) throw new Error(result.error.message ?? "The bank link was cancelled.")

      setStatus("syncing")
      const syncResponse = await fetch("/api/stripe/financial-connections/sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: result.financialConnectionsSession?.id ?? session.sessionId }),
      })
      const synced = (await syncResponse.json()) as BankSnapshot & { error?: string }
      if (!syncResponse.ok) throw new Error(synced.error ?? "Could not save the linked accounts.")
      setSnapshot(synced)
      setStatus("idle")
      setMessage(synced.refreshPending ? "Account linked. Stripe is still collecting balances and transactions." : "Account linked.")
    } catch (error: unknown) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "The bank link failed.")
    }
  }

  async function sync() {
    setStatus("syncing")
    setMessage("")
    try {
      const response = await fetch("/api/stripe/financial-connections/sync", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      })
      const payload = (await response.json()) as BankSnapshot & { error?: string }
      if (!response.ok) throw new Error(payload.error ?? "Could not refresh bank data.")
      setSnapshot(payload)
      setStatus("idle")
      setMessage(payload.refreshPending ? "Refresh started. New data appears when the bank finishes." : "Bank data updated.")
    } catch (error: unknown) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "Could not refresh bank data.")
    }
  }

  const busy = status === "linking" || status === "syncing"
  const feedback = message ? <Status tone={status === "error" ? "error" : "info"}>{message}</Status> : null

  if (!snapshot) {
    return status === "loading" ? (
      <div className="space-y-3" aria-busy="true">
        <span className="sr-only">Loading bank accounts</span>
        <div className="h-20 animate-pulse rounded-2xl bg-white/[0.05]" />
        <div className="h-24 animate-pulse rounded-2xl bg-white/[0.05]" />
      </div>
    ) : (
      feedback
    )
  }

  if (!snapshot.configured) {
    return <EmptyConnection title="Bank balances" body="Bank linking isn’t switched on for this workspace yet." />
  }

  if (!snapshot.linked) {
    return (
      <EmptyConnection
        title="Bank balances and transactions"
        body="Link a checking or savings account. Stripe collects consent, then Manikka reads balances and posted transactions for a credit read."
        action={
          <div className="space-y-2">
            {snapshot.setupMessage ? <Status tone="error">{snapshot.setupMessage}</Status> : null}
            <Button type="button" onClick={link} disabled={busy}>
              {status === "linking" ? "Opening Stripe…" : status === "syncing" ? "Saving accounts…" : "Link bank account"}
            </Button>
            {feedback}
          </div>
        }
      />
    )
  }

  const assessment = snapshot.assessment
  const currency = assessment?.currency ?? snapshot.accounts.find((a) => a.currency)?.currency ?? null
  const rows: LedgerRow[] = snapshot.transactions.map((t) => ({
    id: t.id,
    date: new Date(t.transactedAt).toLocaleDateString(),
    label: masked ? "••••••" : t.description || t.status,
    amount: money(Math.abs(t.amount), t.currency, masked),
    negative: t.amount < 0,
  }))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-1">
        <MaskToggle masked={masked} onToggle={() => setMasked((v) => !v)} />
        <Button type="button" variant="outline" size="sm" onClick={link} disabled={busy}>
          Link another
        </Button>
        <Button type="button" size="sm" onClick={sync} disabled={busy}>
          {status === "syncing" ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      {assessment ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric
              label="Credit read"
              value={assessment.score === null ? VERDICT_LABEL[assessment.verdict] : `${assessment.score} · ${VERDICT_LABEL[assessment.verdict]}`}
            />
            <Metric label="Typical month in" value={money(assessment.monthlyInflow, assessment.currency ?? currency, masked)} />
            <Metric label="Cash on hand" value={money(assessment.averageBalance, assessment.currency ?? currency, masked)} />
          </div>
          {assessment.reasons.length ? (
            <ul className="space-y-1 text-sm text-muted-foreground">
              {assessment.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <Status tone="info">No credit read yet. Refresh after the bank finishes sending data.</Status>
      )}

      <ul className="space-y-2">
        {snapshot.accounts.map((account) => (
          <AccountRow key={account.id} account={account} masked={masked} />
        ))}
      </ul>
      {feedback}
      <Ledger rows={rows} empty="No transactions stored yet." />
    </div>
  )
}

function AccountRow({ account, masked }: { account: BankAccountView; masked: boolean }) {
  const name = account.displayName ?? account.subcategory
  const tail = account.last4 ? `···· ${masked ? "••••" : account.last4}` : ""
  const pending = account.transactionRefreshStatus === "pending" || account.balanceRefreshStatus === "pending"
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm">
      <div>
        <p className="font-medium">
          {account.institutionName ?? "Bank"} · {name} {tail}
        </p>
        <p className="mono-label text-[0.6rem] text-muted-foreground">
          {account.status}
          {pending ? " · refresh in progress" : ""}
        </p>
      </div>
      <p className="figure font-medium">{money(account.availableBalance ?? account.currentBalance, account.currency, masked)}</p>
    </li>
  )
}
