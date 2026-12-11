import { validateEmail } from "@/lib/validation"

export const PASSWORD_RESET_COOKIE = "manikka_password_reset"

export const PASSWORD_RESET_COOKIE_MAX_AGE = 60 * 15

export function encodePasswordResetEmail(email: string) {
  return encodeURIComponent(email.trim().toLowerCase())
}

/** Email stored after a reset was requested, or null when the cookie is missing or forged. */
export function decodePasswordResetEmail(value: string | undefined) {
  if (!value) return null
  try {
    const email = decodeURIComponent(value).trim().toLowerCase()
    if (validateEmail(email)) return null
    return email
  } catch {
    return null
  }
}
