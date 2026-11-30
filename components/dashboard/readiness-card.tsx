import { Check } from "lucide-react"
import { ScoreRing } from "@/components/score-ring"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProfileStepStatus } from "@/lib/income-stats"
import { cn } from "@/lib/utils"

/** Report readiness: one gauge and one checklist. */
export function ReadinessCard({ steps, className }: { steps: ProfileStepStatus[]; className?: string }) {
  const done = steps.filter((s) => s.done).length
  const percent = Math.round((done / steps.length) * 100)
  const next = steps.find((s) => !s.done)

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="mono-label text-[0.6rem] text-[var(--gold)]">Verified profile</p>
            <CardTitle>Report readiness</CardTitle>
          </div>
          <ScoreRing value={done} max={steps.length} size={44} stroke={4} label={`${percent}% ready, ${done} of ${steps.length} steps done`}>
            <span className="text-[0.65rem]">{percent}%</span>
          </ScoreRing>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="space-y-2.5">
          {steps.map((step) => {
            const isNext = step === next
            return (
              <li key={step.id} className="flex items-center gap-2.5 text-[0.8rem]">
                <span
                  aria-hidden="true"
                  className={cn("relative grid size-4 shrink-0 place-items-center rounded-full", step.done ? "bg-[var(--gold)] text-primary-foreground" : "ring-1 ring-white/25")}
                >
                  {step.done ? <Check className="size-2.5" strokeWidth={3} /> : null}
                  {isNext ? <span className="ping-soft absolute inset-0 rounded-full ring-1 ring-[var(--gold)]" /> : null}
                </span>
                <span className={cn(step.done ? "text-muted-foreground" : "text-foreground")}>{step.label}</span>
                <span className="sr-only">{step.done ? "(done)" : isNext ? "(next)" : "(not done yet)"}</span>
              </li>
            )
          })}
        </ol>
        {done === steps.length ? <p className="mono-label mt-4 rounded-lg bg-[var(--gold)]/10 px-3 py-2 text-[0.58rem] text-[var(--gold)]">Ready to share with a lender</p> : null}
      </CardContent>
    </Card>
  )
}
