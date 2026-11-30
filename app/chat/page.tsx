import { redirect } from "next/navigation"

/** Chat lives in the panel inside the app now. Old /chat links land on the dashboard. */
export default function ChatPage() {
  redirect("/dashboard")
}
