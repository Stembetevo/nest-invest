"use client"

import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type LedgerRow = { id: string; date: string; label: string; amount: string; negative: boolean }

export function MaskToggle({ masked, onToggle }: { masked: boolean; onToggle: () => void }) {
  return (
    <Button type="button" variant="ghost" size="sm" onClick={onToggle} aria-pressed={masked} className="text-muted-foreground">
      {masked ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      {masked ? "Show amounts" : "Hide amounts"}
    </Button>
  )
}

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] p-3">
      <p className="mono-label text-[0.62rem] text-muted-foreground">{label}</p>
      <p className="figure mt-1 text-base font-semibold">{value}</p>
    </div>
  )
}

export function Status({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  return <p className={cn("text-sm", tone === "error" ? "text-destructive" : "text-muted-foreground")}>{children}</p>
}

export function EmptyConnection({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-white/15 p-5">
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
      {action}
    </div>
  )
}

export function Ledger({ rows, empty }: { rows: LedgerRow[]; empty: string }) {
  if (!rows.length) return <Status tone="info">{empty}</Status>
  return (
    <div className="max-h-72 overflow-auto rounded-2xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="mono-label sticky top-0 bg-card text-[0.62rem] text-muted-foreground">
          <tr>
            <th className="px-4 py-2.5 font-medium">Date</th>
            <th className="px-2 py-2.5 font-medium">Description</th>
            <th className="px-4 py-2.5 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">{row.date}</td>
              <td className="max-w-48 truncate px-2 py-2.5">{row.label}</td>
              <td className={cn("figure px-4 py-2.5 text-right font-medium", row.negative ? "text-destructive" : "text-[var(--gold)]")}>
                {row.negative ? "−" : "+"}
                {row.amount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
