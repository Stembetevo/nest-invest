import Link from "next/link"
import { Inbox } from "lucide-react"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateOnly } from "@/lib/dates"
import { incomeSourceLabel, type IncomeEntry } from "@/lib/income"
import { formatKes } from "@/lib/money"
import { SourceIcon } from "./source-icon"

/** Transactions list: icon, source, date and a signed amount. */
export function RecentIncome({ entries, className }: { entries: IncomeEntry[]; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Recent income</CardTitle>
        {entries.length ? (
          <CardAction>
            <Link href="/income" className="mono-label text-[0.6rem] text-[var(--gold)] hover:underline">
              View all
            </Link>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {entries.length ? (
          <ul className="divide-y divide-white/[0.07]">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <SourceIcon source={entry.source} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{incomeSourceLabel(entry.source)}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDateOnly(entry.receivedOn)}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </p>
                </div>
                <p className="figure shrink-0 text-sm font-semibold text-[var(--gold)]">+{formatKes(entry.amountKes)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-muted-foreground">
            <Inbox className="size-5" aria-hidden="true" />
            No income yet
          </div>
        )}
      </CardContent>
    </Card>
  )
}
