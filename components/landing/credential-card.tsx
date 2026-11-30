"use client"

import { BadgeCheck } from "lucide-react"
import { CountUp } from "@/components/reveal"
import { ScoreRing } from "@/components/score-ring"
import { SAMPLE_REPORT } from "@/lib/income"

/** The sample income report, drawn as the credential a lender receives. */
export function CredentialCard() {
  const peak = Math.max(...SAMPLE_REPORT.months.map((m) => m.inflow))
  return (
    <article aria-label="Sample income report" className="hero-panel sheen w-full rounded-2xl p-5">
      <header className="flex items-center justify-between gap-3">
        <p className="mono-label text-[var(--gold)]">Income report</p>
        <p className="mono-label inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-2.5 py-1 text-[var(--gold)]">
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          Verified sample
        </p>
      </header>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {SAMPLE_REPORT.name}, {SAMPLE_REPORT.place}
          </p>
          <p className="font-heading mt-1 text-3xl tracking-tight">
            <CountUp value={SAMPLE_REPORT.monthlyIncome} kes />
          </p>
          <p className="mono-label mt-2 text-muted-foreground">Verified monthly income</p>
        </div>
        <ScoreRing value={SAMPLE_REPORT.score} size={56} label={`Income score ${SAMPLE_REPORT.score} out of 100`}>
          <span className="text-base">{SAMPLE_REPORT.score}</span>
        </ScoreRing>
      </div>

      <div className="mt-5 flex h-20 items-end gap-3" aria-hidden="true">
        {SAMPLE_REPORT.months.map((m, i) => (
          <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="grow-y w-full rounded-t-md bg-[var(--gold)]/85"
              style={{ height: `${Math.max(14, (m.inflow / peak) * 56)}px`, "--i": i } as React.CSSProperties}
            />
            <span className="mono-label text-[0.6rem] text-muted-foreground">{m.label}</span>
          </div>
        ))}
      </div>

      <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
        {SAMPLE_REPORT.sources.map((s, i) => (
          <li key={s.name}>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">{s.name}</span>
              <span className="figure font-medium">{s.share}%</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="grow-x h-full rounded-full bg-[var(--gold)]/70"
                style={{ width: `${s.share}%`, "--i": i + 3 } as React.CSSProperties}
              />
            </div>
          </li>
        ))}
      </ul>
    </article>
  )
}
