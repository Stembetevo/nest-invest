import { BalanceCard } from "@/components/dashboard/balance-card"
import { ConnectionsCard } from "@/components/dashboard/connections/connections-card"
import { ReadinessCard } from "@/components/dashboard/readiness-card"
import { RecentIncome } from "@/components/dashboard/recent-income"
import { SourceBreakdown } from "@/components/dashboard/source-breakdown"
import { StatStrip } from "@/components/dashboard/stat-strip"
import type { IncomeEntry } from "@/lib/income"
import type { MonthChange, MonthTotal, ProfileStepStatus, SourceTotal } from "@/lib/income-stats"

export type DashboardViewProps = {
  today: string
  greeting: string
  displayName?: string | null
  monthKey: string
  change: MonthChange
  average: number
  sourceCount: number
  steps: ProfileStepStatus[]
  months: MonthTotal[]
  bySource: SourceTotal[]
  recent: IncomeEntry[]
  insight: string
  stripe: { connected: boolean; accountId?: string }
}

const i = (n: number) => ({ "--i": n }) as React.CSSProperties

/** Overview, banking-app style: balance and trend first, key figures, then activity and evidence. */
export function DashboardView(props: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rise" style={i(0)}>
        <p className="mono-label text-[0.6rem] text-muted-foreground">{props.today}</p>
        <h1 className="mt-1 text-2xl tracking-tight">
          {props.greeting}
          {props.displayName ? `, ${props.displayName}` : ""}
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rise lg:col-span-8" style={i(1)}>
          <BalanceCard monthKey={props.monthKey} change={props.change} months={props.months} insight={props.insight} stripeConnected={props.stripe.connected} className="h-full" />
        </div>
        <div className="rise lg:col-span-4" style={i(2)}>
          <ReadinessCard steps={props.steps} className="h-full" />
        </div>
      </div>

      <div className="rise" style={i(3)}>
        <StatStrip average={props.average} months={props.months} bySource={props.bySource} sourceCount={props.sourceCount} />
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rise lg:col-span-7" style={i(4)}>
          <RecentIncome entries={props.recent} className="h-full" />
        </div>
        <div className="rise lg:col-span-5" style={i(5)}>
          <SourceBreakdown sources={props.bySource} className="h-full" />
        </div>
      </div>

      <div className="rise" style={i(6)}>
        <ConnectionsCard stripe={props.stripe} />
      </div>
    </div>
  )
}
