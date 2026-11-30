"use client"

import { formatKes } from "@/lib/money"
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react"

/**
 * Fades a block in as it scrolls into view. Blocks already on screen are never hidden, and with
 * JavaScript off or reduced motion the content simply stays visible.
 */
export function Reveal({
  children,
  as: Tag = "div",
  index = 0,
  className,
}: {
  children: ReactNode
  as?: ElementType
  index?: number
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const [state, setState] = useState<"hidden" | "shown" | undefined>(undefined)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return

    setState("hidden")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState("shown")
        observer.disconnect()
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={ref} data-reveal={state} className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  )
}

/** Counts up to `value` once. Shows the final value without motion. */
export function CountUp({
  value,
  kes = false,
  duration = 1100,
}: {
  value: number
  /** Format as a KSh amount instead of a plain number. */
  kes?: boolean
  duration?: number
}) {
  const [shown, setShown] = useState(value)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      setShown(value * (1 - Math.pow(1 - t, 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    setShown(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <span className="figure">{kes ? formatKes(Math.round(shown)) : Math.round(shown)}</span>
}
