import { Briefcase, CircleDollarSign, Handshake, Play, Smartphone, type LucideIcon } from "lucide-react"
import type { IncomeSource } from "@/lib/income"
import { cn } from "@/lib/utils"

const ICONS: Record<IncomeSource, LucideIcon> = {
  brand_deals: Handshake,
  youtube: Play,
  mpesa: Smartphone,
  clients: Briefcase,
  other: CircleDollarSign,
}

/** Round icon chip for an income source, the way a bank app marks a merchant. */
export function SourceIcon({ source, className }: { source: IncomeSource; className?: string }) {
  const Icon = ICONS[source] ?? CircleDollarSign
  return (
    <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-[var(--gold)]/12 text-[var(--gold)]", className)}>
      <Icon className="size-4" />
    </span>
  )
}
