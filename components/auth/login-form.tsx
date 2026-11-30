"use client"

import Link from "next/link"
import { login } from "@/app/auth/actions"
import { AuthDivider } from "@/components/auth/auth-divider"
import { GoogleButton } from "@/components/auth/google-button"
import { FormAlert } from "@/components/form-alert"
import { FormField } from "@/components/form-field"
import { PasswordField } from "@/components/auth/password-field"
import { SubmitButton } from "@/components/submit-button"
import { validateLoginForm } from "@/lib/validation"
import { formText, useValidatedAction } from "@/components/use-validated-action"

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const { state, formAction, pending, onSubmit, errors, serverError } = useValidatedAction(
    login,
    {},
    (formData) =>
      validateLoginForm({
        email: formText(formData, "email"),
        password: formText(formData, "password"),
      })
  )

  return (
    <div className="space-y-3.5">
      <GoogleButton next={next ?? "/dashboard"} />
      <AuthDivider />
      <form action={formAction} onSubmit={onSubmit} noValidate className="space-y-3.5">
      {notice && !serverError ? <FormAlert tone="error">{notice}</FormAlert> : null}
      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        inputMode="email"
        defaultValue={state.email}
        error={errors.email}
      />
      <PasswordField
        id="password"
        name="password"
        label="Password"
        autoComplete="current-password"
        error={errors.password}
      />
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-xs font-medium text-primary">
          Forgot password?
        </Link>
      </div>
      <SubmitButton pending={pending} pendingLabel="Signing in…">
        Log in
      </SubmitButton>
      </form>
    </div>
  )
}
