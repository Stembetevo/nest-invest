"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const FAQ = [
  { q: "Do I need a payslip or bank statement?", a: "No. Your own income log and connected sources are the record. That is the point." },
  { q: "What does a lender actually see?", a: "Your score, monthly income and the pattern behind it. Only you can see the report until you share it." },
  { q: "How is the score built?", a: "Repeating payers and steady months raise it. A loan officer can read it at a glance." },
  { q: "Is Manikka a lender or credit bureau?", a: "No. Manikka produces income proof. Lenders make their own decisions." },
]

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {FAQ.map((item, i) => {
        const open = openIndex === i
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
                className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left font-sans text-[0.95rem] font-medium focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {item.q}
                <Plus aria-hidden="true" className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-45 text-[var(--gold)]")} />
              </button>
            </h3>
            <div
              id={`faq-${i}`}
              role="region"
              className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
