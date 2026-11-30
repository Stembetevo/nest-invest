import Link from "next/link"
import { ArrowRight, Check, Lock, Share2, ShieldCheck, Wallet, type LucideIcon } from "lucide-react"
import { CredentialCard } from "@/components/landing/credential-card"
import { Faq } from "@/components/landing/faq"
import { LandingHeader } from "@/components/landing/landing-header"
import { ManikkaWordmark } from "@/components/manikka-mark"
import { Reveal } from "@/components/reveal"
import { INCOME_SOURCES } from "@/lib/income"

const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Wallet, title: "Add your income", body: "Log payments by hand or connect Stripe and your bank. Pick the sources you earn from." },
  { icon: ShieldCheck, title: "Build your record", body: "Two months of steady entries and a complete profile turn your log into a report." },
  { icon: Share2, title: "Share when you choose", body: "Send the score and six-month pattern to a lender. They pay for it. You don’t." },
]

const GUARANTEES = [
  "You decide who sees your report",
  "Lenders get a summary, never your raw statement",
  "No M-Pesa PIN, no held funds, no loans from us",
]

const TICKER = [...INCOME_SOURCES.map((s) => s.label), "Stripe payouts", "Bank accounts"]

const primaryCta =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--gold)] px-6 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_-12px_var(--gold)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--gold)]/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

function SectionHead({ n, label, title, body }: { n: string; label: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="mono-label text-[var(--gold)]">
        {n} <span className="text-muted-foreground">/</span> {label}
      </p>
      <h2 className="mt-3 text-2xl tracking-tight sm:text-3xl">{title}</h2>
      {body ? <p className="mt-3 text-muted-foreground">{body}</p> : null}
    </div>
  )
}

export function LandingPage({ signedIn = false }: { signedIn?: boolean }) {
  const start = signedIn ? "/dashboard" : "/signup"
  const startLabel = signedIn ? "Open your dashboard" : "Start your income record"

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <LandingHeader signedIn={signedIn} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative">
          <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[40rem]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pt-10 pb-14 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pt-16 lg:pb-20">
            <div>
              <p className="rise mono-label inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-[var(--gold)]" aria-hidden="true" />
                Income proof, no payslip needed
              </p>
              <h1 className="rise mt-5 max-w-lg text-4xl tracking-tight sm:text-5xl" style={{ "--i": 1 } as React.CSSProperties}>
                Every shilling you earn, on the record.
              </h1>
              <p className="rise mt-4 max-w-md text-base leading-relaxed text-muted-foreground" style={{ "--i": 2 } as React.CSSProperties}>
                Manikka turns income from M-Pesa, Stripe and clients into a verified report lenders can read. Free for you.
              </p>
              <div className="rise mt-7 flex flex-col gap-4 sm:flex-row sm:items-center" style={{ "--i": 3 } as React.CSSProperties}>
                <Link href={start} className={primaryCta}>
                  {startLabel}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href="#how" className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                  How it works
                </a>
              </div>
            </div>
            <div className="rise w-full lg:max-w-sm lg:justify-self-end" style={{ "--i": 3 } as React.CSSProperties}>
              <CredentialCard />
            </div>
          </div>
        </section>

        {/* Sources ticker */}
        <div className="marquee border-y border-white/10 bg-white/[0.02] py-4" aria-label="Income sources Manikka counts">
          <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <ul className="marquee-track flex w-max gap-12 pr-12" aria-hidden="false">
              {[...TICKER, ...TICKER].map((item, i) => (
                <li key={`${item}-${i}`} aria-hidden={i >= TICKER.length || undefined} className="mono-label flex items-center gap-12 text-muted-foreground">
                  {item}
                  <span className="size-1 rounded-full bg-[var(--gold)]/70" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <Reveal>
            <SectionHead
              n="01"
              label="How it works"
              title="You get paid. Banks just can’t see it yet."
              body="From daily income to a file a lender expects."
            />
          </Reveal>
          <ol className="relative mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6">
            <span aria-hidden="true" className="on-reveal-x absolute top-[2.4rem] right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-[var(--gold)]/50 to-transparent lg:block" />
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} as="li" index={i} className="surface lift relative rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-[var(--gold)] text-primary-foreground shadow-[0_10px_24px_-10px_var(--gold)]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="mono-label text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-base font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal as="ul" className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
            {GUARANTEES.map((g) => (
              <li key={g} className="flex items-start gap-3 bg-background/90 px-5 py-4 text-sm text-muted-foreground">
                <Check className="mt-1 size-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
                {g}
              </li>
            ))}
          </Reveal>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-white/10 bg-white/[0.015]">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
            <Reveal>
              <SectionHead n="02" label="Pricing" title="Free for you. Lenders pay for the proof." />
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:max-w-3xl lg:gap-6">
              <Reveal as="article" index={0} className="surface relative rounded-2xl border border-[var(--gold)]/40 p-6">
                <p className="mono-label text-[var(--gold)]">For earners</p>
                <p className="font-heading mt-3 text-4xl">KSh 0</p>
                <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
                  {["Unlimited income logging", "Dashboard, charts and Manikka chat", "Stripe and bank connections"].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal as="article" index={1} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <p className="mono-label text-muted-foreground">For lenders</p>
                <p className="font-heading mt-3 text-4xl">KSh 500</p>
                <p className="mono-label mt-2 text-muted-foreground">per approved report</p>
                <p className="mt-5 flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <Lock className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  Lenders pay only when you share. The fee covers the proof, not your loan.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-32">
          <Reveal>
            <SectionHead n="03" label="FAQ" title="Questions, answered" />
          </Reveal>
          <Reveal index={1}>
            <Faq />
          </Reveal>
        </section>

        {/* Close */}
        <section className="px-5 pb-16 sm:px-8 lg:pb-20">
          <Reveal className="hero-panel mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-2xl px-6 py-8 sm:px-10 md:flex-row md:items-center">
            <h2 className="max-w-md text-xl tracking-tight sm:text-2xl">Start building the record a lender can read.</h2>
            <Link href={start} className={`${primaryCta} shrink-0`}>
              {signedIn ? "Open your dashboard" : "Get started"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <ManikkaWordmark />
          <p>Manikka is not a lender, bank or licensed credit bureau. © {new Date().getFullYear()} Manikka.</p>
        </div>
      </footer>
    </div>
  )
}
