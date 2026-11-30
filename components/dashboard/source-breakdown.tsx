import { PieChart } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { incomeSourceLabel } from "@/lib/income"
import type { SourceTotal } from "@/lib/income-stats"
import { formatKes } from "@/lib/money"
import { SourceIcon } from "./source-icon"

/** Where the last six months of income came from, as share bars. */
export function SourceBreakdown({ sources, className }: { sources: SourceTotal[]; className?: string }) {
  const total = sources.reduce((sum, s) => sum + s.total, 0)
  return (
    <Card className={className}>
      <CardHeader>
        <p className="mono-label text-[0.6rem] text-[var(--gold)]">Last 6 months</p>
        <CardTitle>By source</CardTitle>
      </CardHeader>
      <CardContent>
        {total > 0 ? (
          <ul className="space-y-4">
            {sources.map((s, i) => {
              const share = Math.round((s.total / total) * 100)
              return (
                <li key={s.source} className="flex items-center gap-3">
                  <SourceIcon source={s.source} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium">{incomeSourceLabel(s.source)}</span>
                      <span className="figure text-xs text-muted-foreground">
                        {formatKes(s.total)} · {share}%
                      </span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="grow-x h-full rounded-full bg-[var(--gold)]" style={{ width: `${Math.max(share, 2)}%`, "--i": i } as React.CSSProperties} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-muted-foreground">
            <PieChart className="size-5" aria-hidden="true" />
            Fills in as you add income
          </div>
        )}
      </CardContent>
    </Card>
  )
}
