import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { CountUp } from "@/components/reveal"
import { formatMonthKey } from "@/lib/dates"
import { describeMonthChange, type MonthChange } from "@/lib/income-stats"
import { formatKes } from "@/lib/money"
import { cn } from "@/lib/utils"

const ICONS = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus }

/** The one headline number: this month's income, how it moved, and the six-month baseline. */
export function EarningsCard({
  monthKey,
  change,
  average,
  sourceCount,
  className,
}: {
  monthKey: string
  change: MonthChange
  average: number
  sourceCount: number
  className?: string
}) {
  const Icon = ICONS[change.direction]
  const empty = change.current === 0 && change.previous === 0

  return (
    <section aria-labelledby="earned-heading" className={cn("hero-panel flex flex-col justify-between gap-8 rounded-3xl p-7", className)}>
      <div>
        <h2 id="earned-heading" className="mono-label font-sans text-[var(--gold)]">
          Earned in {formatMonthKey(monthKey)}
        </h2>
        <p className="font-heading mt-4 text-5xl tracking-tight xl:text-6xl">
          <CountUp value={change.current} kes />
        </p>
        <p
          className={cn(
            "mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm",
            change.direction === "up" && !empty ? "text-[var(--gold)]" : "text-muted-foreground"
          )}
        >
          {empty ? null : <Icon className="size-4" aria-hidden="true" />}
          {describeMonthChange(change)}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
        <div>
          <dt className="mono-label text-[0.62rem] text-muted-foreground">6-month average</dt>
          <dd className="figure mt-1 font-medium">{formatKes(Math.round(average))}</dd>
        </div>
        <div>
          <dt className="mono-label text-[0.62rem] text-muted-foreground">Sources</dt>
          <dd className="figure mt-1 font-medium">{sourceCount}</dd>
        </div>
      </dl>
    </section>
  )
}
