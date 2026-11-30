import { MessageCircle } from "lucide-react"
import { OpenChatButton } from "@/components/chat/chat-launcher"
import { ManikkaAvatar } from "@/components/chat/manikka-avatar"
import { cn } from "@/lib/utils"

export function InsightCard({ insight, className }: { insight: string; className?: string }) {
  return (
    <section aria-label="Insight from Manikka" className={cn("surface flex flex-col gap-4 rounded-3xl p-6", className)}>
      <div className="flex items-center gap-3">
        <ManikkaAvatar className="size-9 [&_svg]:size-4" />
        <p className="mono-label text-[0.62rem] text-muted-foreground">Manikka noticed</p>
      </div>
      <p className="flex-1 text-[0.95rem] leading-relaxed">{insight}</p>
      <OpenChatButton className="group inline-flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-[var(--gold)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
        <MessageCircle className="size-4" aria-hidden="true" />
        Ask a follow-up
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </OpenChatButton>
    </section>
  )
}
