import Link from "next/link"
import { ArrowDownRight, ArrowUpRight, MessageCircle, Minus, Plus } from "lucide-react"
import { OpenChatButton } from "@/components/chat/chat-launcher"
import { CountUp } from "@/components/reveal"
import { formatMonthKey } from "@/lib/dates"
import { describeMonthChange, type MonthChange, type MonthTotal } from "@/lib/income-stats"
import { formatKes } from "@/lib/money"
import { cn } from "@/lib/utils"

const ICONS = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus }

function Sparkline({ months }: { months: MonthTotal[] }) {
  const w = 320
  const h = 80
  const top = 8
  const values = months.map((m) => m.total)
  const max = Math.max(...values, 1)
  const min = Math.min(...values)
  // Start the scale a little below the lowest month so movement is visible.
  const floor = min === max ? 0 : Math.max(min - (max - min) * 0.6, 0)
  const y = (v: number) => h - ((v - floor) / (max - floor || 1)) * (h - top) - 2
  const pts = months.map((m, i) => [(i / Math.max(months.length - 1, 1)) * w, y(m.total)] as const)
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ")
  const area = `${line} L${w} ${h} L0 ${h} Z`
  const [lx, ly] = pts[pts.length - 1]
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-20 w-full overflow-visible" role="img" aria-label={`Income trend over ${months.length} months`}>
        <defs>
          <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#spark-fill)" className="rise" style={{ animationDelay: "0.6s" }} />
        <path d={line} fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} style={{ animation: "draw 1.4s cubic-bezier(0.22,1,0.36,1) 0.3s both", "--len": 1 } as React.CSSProperties} vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden="true" className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--gold)]" style={{ left: `${(lx / w) * 100}%`, top: `${(ly / h) * 100}%` }}>
        <span className="ping-soft absolute inset-0 rounded-full bg-[var(--gold)]" />
      </span>
    </div>
  )
}

/** Account-style headline: this month's income, its movement, a trend line and the main actions. */
export function BalanceCard({
  monthKey,
  change,
  months,
  insight,
  stripeConnected,
  className,
}: {
  monthKey: string
  change: MonthChange
  months: MonthTotal[]
  insight: string
  stripeConnected: boolean
  className?: string
}) {
  const Icon = ICONS[change.direction]
  const empty = change.current === 0 && change.previous === 0
  const first = months[0]?.key
  const last = months[months.length - 1]?.key

  return (
    <section aria-labelledby="earned-heading" className={cn("hero-panel flex flex-col gap-4 rounded-2xl p-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id="earned-heading" className="mono-label font-sans text-[var(--gold)]">
            Earned in {formatMonthKey(monthKey)}
          </h2>
          <p className="font-heading mt-2 text-3xl tracking-tight whitespace-nowrap sm:text-4xl">
            <CountUp value={change.current} kes />
          </p>
        </div>
        <p
          className={cn(
            "mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs",
            change.direction === "up" && !empty ? "text-[var(--gold)]" : "text-muted-foreground"
          )}
        >
          {empty ? null : <Icon className="size-3.5" aria-hidden="true" />}
          {describeMonthChange(change)}
        </p>
      </div>

      <div>
        <Sparkline months={months} />
        <div className="mono-label mt-1 flex justify-between text-[0.58rem] text-muted-foreground">
          <span>{first ? formatMonthKey(first, true) : ""}</span>
          <span>{last ? formatMonthKey(last, true) : ""}</span>
        </div>
      </div>

      <p className="border-t border-white/10 pt-3 text-xs leading-relaxed text-muted-foreground">
        <span className="mono-label mr-2 text-[0.58rem] text-[var(--gold)]">Manikka</span>
        {insight}
      </p>

      <div className="flex flex-wrap gap-2">
        <Link href="/income#add" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3.5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
          <Plus className="size-4" aria-hidden="true" />
          Add income
        </Link>
        <OpenChatButton className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3.5 text-sm font-medium transition-colors hover:bg-white/15 lg:hidden">
          <MessageCircle className="size-4" aria-hidden="true" />
          Ask Manikka
        </OpenChatButton>
        {stripeConnected ? null : (
          <a href="/api/stripe/connect" className="inline-flex h-9 items-center rounded-lg bg-white/10 px-3.5 text-sm font-medium transition-colors hover:bg-white/15">
            Connect Stripe
          </a>
        )}
      </div>
    </section>
  )
}
