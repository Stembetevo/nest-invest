"use server"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { AUTH_MESSAGES, authErrorMessage, passwordResetRequestError } from "@/lib/auth-errors"
import { preferredAppOrigin, resolveAuthRedirect, safeNextPath } from "@/lib/auth-redirect"
import {
  decodePasswordResetEmail,
  encodePasswordResetEmail,
  PASSWORD_RESET_COOKIE,
  PASSWORD_RESET_COOKIE_MAX_AGE,
} from "@/lib/password-reset-session"
import { fetchProfile } from "@/lib/creator-data"
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED } from "@/lib/supabase/env"
import { createClient } from "@/lib/supabase/server"
import {
  hasErrors,
  validateEmail,
  validateLoginForm,
  validateResetForm,
  validateSignupForm,
  type FieldErrors,
} from "@/lib/validation"

export type AuthFormState = {
  error?: string
  message?: string
  email?: string
  fieldErrors?: FieldErrors<"email" | "password" | "confirm" | "code">
}

function text(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

async function siteUrl() {
  const h = await headers()
  const origin = h.get("origin")
  const host = h.get("x-forwarded-host") ?? h.get("host")
  const proto = h.get("x-forwarded-proto") ?? "http"
  const requestOrigin = origin ?? (host ? `${proto}://${host}` : null)
  return preferredAppOrigin([
    requestOrigin,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ])
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email").trim()
  const password = text(formData, "password")
  const fieldErrors = validateLoginForm({ email, password })
  if (hasErrors(fieldErrors)) return { fieldErrors, email }
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED, email }

  let destination = safeNextPath(text(formData, "next"))
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: authErrorMessage(error), email }
    const { data } = await supabase.auth.getUser()
    if (data.user) {
      try {
        const profile = await fetchProfile(supabase, data.user.id)
        const url = new URL(destination, "http://local")
        destination =
          resolveAuthRedirect({
            pathname: url.pathname,
            search: url.search,
            isAuthenticated: true,
            onboardingComplete: Boolean(profile?.onboardingCompletedAt),
          }) ?? destination
      } catch {
        // A profile read failure should not undo a successful login.
      }
    }
  } catch (error) {
    return { error: authErrorMessage(error), email }
  }

  redirect(destination)
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email").trim()
  const password = text(formData, "password")
  const fieldErrors = validateSignupForm({ email, password })
  if (hasErrors(fieldErrors)) return { fieldErrors, email }
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED, email }

  let signedIn = false
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${await siteUrl()}/auth/callback?next=/onboarding`,
        data: { account_type: "creator" },
      },
    })
    if (error) return { error: authErrorMessage(error), email }
    // With email confirmation on, Supabase hides existing accounts by returning a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      return { error: AUTH_MESSAGES.emailInUse, email }
    }
    signedIn = Boolean(data.session)
  } catch (error) {
    return { error: authErrorMessage(error), email }
  }

  if (signedIn) redirect("/onboarding")
  return {
    email,
    message: `Check ${email} for a confirmation link. Open it on this device to finish signing up.`,
  }
}

export async function requestPasswordReset(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = text(formData, "email").trim()
  const emailError = validateEmail(email)
  if (emailError) return { fieldErrors: { email: emailError }, email }
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED, email }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password`,
    })
    if (error) return { error: passwordResetRequestError(error), email }
  } catch (error) {
    return { error: passwordResetRequestError(error), email }
  }

  const cookieStore = await cookies()
  cookieStore.set(PASSWORD_RESET_COOKIE, encodePasswordResetEmail(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PASSWORD_RESET_COOKIE_MAX_AGE,
  })
  redirect("/reset-password")
}

export async function resetPassword(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const code = text(formData, "code").trim()
  const password = text(formData, "password")
  const confirm = text(formData, "confirm")
  const fieldErrors = validateResetForm({ code, password, confirm })
  if (hasErrors(fieldErrors)) return { fieldErrors }
  if (!isSupabaseConfigured()) return { error: SUPABASE_NOT_CONFIGURED }

  const cookieStore = await cookies()
  const email = decodePasswordResetEmail(cookieStore.get(PASSWORD_RESET_COOKIE)?.value)
  if (!email) {
    return { error: "Request a reset code before choosing a new password." }
  }

  try {
    const supabase = await createClient()
    const { error: verifyError } = /^\d{6,8}$/.test(code)
      ? await supabase.auth.verifyOtp({ email, token: code, type: "recovery" })
      : await supabase.auth.verifyOtp({ token_hash: code, type: "recovery" })
    if (verifyError) return { error: authErrorMessage(verifyError) }
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return { error: authErrorMessage(error) }
    cookieStore.delete(PASSWORD_RESET_COOKIE)
  } catch (error) {
    return { error: authErrorMessage(error) }
  }

  redirect("/dashboard")
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(text(formData, "next"), "/onboarding")
  const back = next.startsWith("/onboarding") ? "/signup" : "/login"

  if (!isSupabaseConfigured()) redirect(`${back}?error=oauth`)

  let url: string | null = null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${await siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    })
    if (!error && data.url) url = data.url
  } catch {
    url = null
  }

  if (!url) redirect(`${back}?error=oauth`)
  redirect(url)
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  redirect("/login")
}
