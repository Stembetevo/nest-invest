import { Inbox } from "lucide-react"
import { AddIncomeForm } from "@/components/income/add-income-form"
import { IncomeList } from "@/components/income/income-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatMonthKey } from "@/lib/dates"
import type { IncomeEntry } from "@/lib/income"
import { monthKeyOf } from "@/lib/income-stats"
import { formatKes } from "@/lib/money"

function groupByMonth(entries: IncomeEntry[]) {
  const groups = new Map<string, IncomeEntry[]>()
  for (const entry of entries) {
    const key = monthKeyOf(entry)
    groups.set(key, [...(groups.get(key) ?? []), entry])
  }
  return [...groups.entries()].map(([key, items]) => ({
    key,
    items,
    total: items.reduce((sum, item) => sum + item.amountKes, 0),
  }))
}

const i = (n: number) => ({ "--i": n }) as React.CSSProperties

/**
 * The form stays in view on the left while the history scrolls beside it. History is one ledger
 * grouped by month, each month showing its total against the biggest month.
 */
export function IncomeView({ entries, today }: { entries: IncomeEntry[]; today: string }) {
  const total = entries.reduce((sum, entry) => sum + entry.amountKes, 0)
  const groups = groupByMonth(entries)
  const peak = Math.max(...groups.map((g) => g.total), 1)

  return (
    <div className="space-y-6">
      <div className="rise flex flex-wrap items-end justify-between gap-x-8 gap-y-3" style={i(0)}>
        <div>
          <p className="mono-label text-[0.6rem] text-muted-foreground">Ledger</p>
          <h1 className="mt-1 text-2xl tracking-tight">All income</h1>
        </div>
        {entries.length ? (
          <p className="text-muted-foreground">
            <span className="figure font-medium text-foreground">{formatKes(total)}</span> across {entries.length}{" "}
            {entries.length === 1 ? "payment" : "payments"}
          </p>
        ) : null}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(20rem,22rem)_minmax(0,1fr)] lg:gap-6">
        <Card id="add" className="rise w-full max-w-xl scroll-mt-24 lg:sticky lg:top-8 lg:max-w-none" style={i(1)}>
          <CardHeader>
            <p className="mono-label text-[0.6rem] text-[var(--gold)]">New entry</p>
            <CardTitle>Add income</CardTitle>
          </CardHeader>
          <CardContent>
            <AddIncomeForm today={today} />
          </CardContent>
        </Card>

        {groups.length ? (
          <div className="space-y-6">
            {groups.map((group, index) => (
              <section key={group.key} aria-labelledby={`month-${group.key}`} className="rise" style={i(index + 2)}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h2 id={`month-${group.key}`} className="text-lg">
                    {formatMonthKey(group.key)}
                  </h2>
                  <p className="figure text-sm text-muted-foreground">{formatKes(group.total)}</p>
                </div>
                <div aria-hidden="true" className="mb-3 h-px bg-white/10">
                  <div className="grow-x h-px bg-[var(--gold)]" style={{ width: `${(group.total / peak) * 100}%`, "--i": index + 2 } as React.CSSProperties} />
                </div>
                <div className="surface rounded-2xl p-4">
                  <IncomeList entries={group.items} />
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rise rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center" style={i(2)}>
            <Inbox className="mx-auto size-8 text-[var(--gold)]" aria-hidden="true" />
            <h2 className="mt-3 text-lg">No income logged yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Add your first payment with the form. It appears here and on your overview.</p>
          </div>
        )}
      </div>
    </div>
  )
}
