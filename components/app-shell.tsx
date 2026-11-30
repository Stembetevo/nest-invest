"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, LogOut, MessageCircle, ReceiptText } from "lucide-react"
import { signOut } from "@/app/auth/actions"
import { ChatProvider, OpenChatButton } from "@/components/chat/chat-launcher"
import { ManikkaWordmark } from "@/components/manikka-mark"
import { cn } from "@/lib/utils"

const APP_ROUTES = ["/dashboard", "/income"]
const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/income", label: "Income", icon: ReceiptText },
]

const matches = (pathname: string, route: string) => pathname === route || pathname.startsWith(`${route}/`)

function SignOutButton({ className, label = true }: { className?: string; label?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        aria-label="Sign out"
        className={cn(
          "flex items-center gap-3 rounded-xl text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          className
        )}
      >
        <LogOut className="size-5" aria-hidden="true" />
        {label ? "Sign out" : null}
      </button>
    </form>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Onboarding: focused layout, no navigation.
  if (matches(pathname, "/onboarding")) {
    return (
      <div className="flex min-h-dvh flex-col">
        <header className="border-b border-white/10">
          <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-5">
            <Link href="/dashboard" aria-label="Manikka home">
              <ManikkaWordmark />
            </Link>
            <SignOutButton className="px-2 py-1.5" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
      </div>
    )
  }
  if (!APP_ROUTES.some((r) => matches(pathname, r))) return children

  return (
    <ChatProvider>
      <div className="min-h-dvh lg:pl-56">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-white/10 bg-sidebar px-3 py-6 lg:flex">
          <Link href="/dashboard" aria-label="Manikka home" className="px-3">
            <ManikkaWordmark />
          </Link>
          <p className="mono-label mt-8 px-3 text-[0.62rem] text-muted-foreground">Workspace</p>
          <nav aria-label="App" className="mt-3 flex flex-col gap-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = matches(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors duration-200",
                    active ? "bg-[var(--gold)]/12 text-[var(--gold)]" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-1/2 -left-3 w-0.5 -translate-y-1/2 rounded-r-full bg-[var(--gold)] transition-all duration-300",
                      active ? "h-5 opacity-100" : "h-2 opacity-0"
                    )}
                  />
                  <Icon className="size-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  {label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto space-y-3">
            <OpenChatButton className="surface lift flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--gold)]/15 text-[var(--gold)]">
                <MessageCircle className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-medium">Ask Manikka</span>
                <span className="block text-[0.7rem] text-muted-foreground">About your income</span>
              </span>
            </OpenChatButton>
            <div className="border-t border-white/10 pt-3">
              <SignOutButton className="h-9 w-full px-3 hover:bg-white/5" />
            </div>
          </div>
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-background/85 backdrop-blur-md lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/dashboard" aria-label="Manikka home">
              <ManikkaWordmark />
            </Link>
            <SignOutButton label={false} className="size-11 justify-center" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-8">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>

        {/* Mobile tab bar */}
        <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = matches(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors", active ? "text-[var(--gold)]" : "text-muted-foreground")}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </Link>
            )
          })}
          <OpenChatButton className="flex h-16 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground">
            <MessageCircle className="size-5" aria-hidden="true" />
            Ask
          </OpenChatButton>
        </nav>
      </div>
    </ChatProvider>
  )
}
