import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthCard } from "@/components/auth/auth-card"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { decodePasswordResetEmail, PASSWORD_RESET_COOKIE } from "@/lib/password-reset-session"

export const metadata: Metadata = { title: "Choose a new password — Manikka" }

export default async function ResetPasswordPage() {
  const jar = await cookies()
  const email = decodePasswordResetEmail(jar.get(PASSWORD_RESET_COOKIE)?.value)
  if (!email) redirect("/forgot-password")

  return (
    <AuthCard
      title="Choose a new password"
      description="Enter the code from your email, then choose a new password."
      footer={
        <Link href="/forgot-password" className="font-medium text-primary">
          Send a new code
        </Link>
      }
    >
      <ResetPasswordForm email={email} />
    </AuthCard>
  )
}
