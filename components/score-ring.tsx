import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Circular gauge that fills on mount. `children` sits in the centre. */
export function ScoreRing({
  value,
  max = 100,
  size = 64,
  stroke = 6,
  label,
  children,
  className,
}: {
  value: number
  max?: number
  size?: number
  stroke?: number
  label: string
  children?: ReactNode
  className?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const ratio = Math.min(Math.max(value / max, 0), 1)
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="ring-fill"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
          style={{ "--ring-c": c } as CSSProperties}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-semibold">{children}</span>
    </div>
  )
}
