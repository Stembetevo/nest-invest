import type { ReactNode } from "react"
import Link from "next/link"
import { FormAlert } from "@/components/form-alert"
import { ManikkaWordmark } from "@/components/manikka-mark"
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED } from "@/lib/supabase/env"

/** One compact centred card. Fits a phone screen without scrolling. */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-8">
      <div className="page-enter w-full max-w-[22rem]">
        <Link href="/" aria-label="Manikka home" className="mx-auto mb-6 flex w-fit">
          <ManikkaWordmark />
        </Link>
        <div className="surface rounded-2xl p-6">
          <h1 className="text-xl tracking-tight">{title}</h1>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
          {isSupabaseConfigured() ? null : (
            <div className="mt-4">
              <FormAlert tone="error">{SUPABASE_NOT_CONFIGURED}</FormAlert>
            </div>
          )}
          <div className="mt-5">{children}</div>
        </div>
        {footer ? <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div> : null}
      </div>
    </div>
  )
}
