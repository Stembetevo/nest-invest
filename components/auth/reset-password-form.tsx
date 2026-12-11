"use client"

import { resetPassword } from "@/app/auth/actions"
import { PasswordField } from "@/components/auth/password-field"
import { FormAlert } from "@/components/form-alert"
import { FormField } from "@/components/form-field"
import { SubmitButton } from "@/components/submit-button"
import { MIN_PASSWORD_LENGTH, validateResetForm } from "@/lib/validation"
import { formText, useValidatedAction } from "@/components/use-validated-action"

export function ResetPasswordForm({ email }: { email: string }) {
  const { formAction, pending, onSubmit, errors, serverError } = useValidatedAction(
    resetPassword,
    {},
    (formData) =>
      validateResetForm({
        code: formText(formData, "code"),
        password: formText(formData, "password"),
        confirm: formText(formData, "confirm"),
      })
  )

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="space-y-3.5">
      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}
      <p className="text-sm text-muted-foreground">
        Code sent to <span className="font-medium text-foreground">{email}</span>
      </p>
      <FormField
        id="code"
        name="code"
        type="text"
        label="Code from email"
        autoComplete="one-time-code"
        spellCheck={false}
        hint="The code or hash in the password reset email."
        error={errors.code}
      />
      <PasswordField
        id="password"
        name="password"
        label="New password"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={errors.password}
      />
      <PasswordField
        id="confirm"
        name="confirm"
        label="Confirm new password"
        autoComplete="new-password"
        error={errors.confirm}
      />
      <SubmitButton pending={pending} pendingLabel="Saving…">
        Save new password
      </SubmitButton>
    </form>
  )
}
