import { formatMonthKey } from "@/lib/dates"
import { incomeSourceLabel } from "@/lib/income"
import type { MonthTotal, SourceTotal } from "@/lib/income-stats"
import { formatKes } from "@/lib/money"

/** Four small figures, the way a bank app shows account stats under the balance. */
export function StatStrip({ average, months, bySource, sourceCount }: { average: number; months: MonthTotal[]; bySource: SourceTotal[]; sourceCount: number }) {
  const best = months.reduce((a, b) => (b.total > a.total ? b : a), months[0])
  const top = bySource[0]
  const stats = [
    { label: "6-month average", value: formatKes(Math.round(average)) },
    { label: "Best month", value: best && best.total > 0 ? formatKes(best.total) : "—", note: best && best.total > 0 ? formatMonthKey(best.key, true) : undefined },
    { label: "Top source", value: top && top.total > 0 ? incomeSourceLabel(top.source) : "—" },
    { label: "Sources", value: String(sourceCount) },
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="surface lift rounded-xl px-4 py-3">
          <dt className="mono-label text-[0.58rem] text-muted-foreground">{s.label}</dt>
          <dd className="figure mt-1 flex items-baseline gap-2 text-base font-semibold">
            {s.value}
            {s.note ? <span className="mono-label text-[0.58rem] font-normal text-muted-foreground">{s.note}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  )
}
