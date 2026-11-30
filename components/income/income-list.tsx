import { formatDateOnly } from "@/lib/dates"
import { incomeSourceLabel, type IncomeEntry } from "@/lib/income"
import { formatKes } from "@/lib/money"

export function IncomeList({ entries }: { entries: IncomeEntry[] }) {
  return (
    <ul className="divide-y divide-white/10">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="text-sm font-medium">{incomeSourceLabel(entry.source)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatDateOnly(entry.receivedOn)}
              {entry.note ? <span className="break-words"> · {entry.note}</span> : null}
            </p>
          </div>
          <p className="figure shrink-0 text-sm font-semibold text-[var(--gold)]">{formatKes(entry.amountKes)}</p>
        </li>
      ))}
    </ul>
  )
}
