"use client"

import Link from "next/link"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ManikkaWordmark } from "@/components/manikka-mark"
import { cn } from "@/lib/utils"

export const SECTIONS = [
  { id: "how", label: "How it works" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const

const cta =
  "inline-flex h-9 items-center rounded-lg bg-[var(--gold)] px-3.5 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-[var(--gold)]/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

export function LandingHeader({ signedIn }: { signedIn: boolean }) {
  const navRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)
  const [scrolled, setScrolled] = useState(false)

  // Scroll-spy: highlight the section nearest the top of the viewport.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      const line = window.innerHeight * 0.35
      let current: string | null = null
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Slide the highlight under the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const el = active ? navRef.current?.querySelector<HTMLElement>(`[data-section="${active}"]`) : null
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null)
    }
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [active])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300",
        scrolled ? "border-white/10 bg-background/80" : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Manikka home">
          <ManikkaWordmark />
        </Link>

        <nav ref={navRef} aria-label="Sections" className="relative hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 md:flex">
          {pill ? (
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-full bg-[var(--gold)]/15 ring-1 ring-[var(--gold)]/30 transition-[left,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ left: pill.left, width: pill.width }}
            />
          ) : null}
          {SECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-section={item.id}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                active === item.id ? "text-[var(--gold)]" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          {signedIn ? (
            <Link href="/dashboard" className={cta}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                Log in
              </Link>
              <Link href="/signup" className={cta}>
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
