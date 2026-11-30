/**
 * Soft coloured circles that drift slowly behind every page: solid blurred discs plus a few thin
 * rings. Kept low-contrast so text stays readable; frozen when the visitor prefers reduced motion.
 */
const DISCS = [
  { cls: "orb-1 left-[-8%] top-[4%] size-[34rem] bg-[oklch(0.84_0.14_88/0.13)] blur-3xl" },
  { cls: "orb-2 right-[-6%] top-[18%] size-[30rem] bg-[oklch(0.55_0.12_235/0.2)] blur-3xl" },
  { cls: "orb-3 left-[28%] bottom-[-12%] size-[36rem] bg-[oklch(0.55_0.1_190/0.14)] blur-3xl" },
  { cls: "orb-2 right-[22%] top-[-8%] size-40 bg-[oklch(0.84_0.14_88/0.14)] blur-2xl" },
  { cls: "orb-1 left-[12%] bottom-[14%] size-24 bg-[oklch(0.6_0.12_300/0.16)] blur-xl" },
  { cls: "orb-3 right-[8%] bottom-[18%] size-52 bg-[oklch(0.6_0.1_215/0.14)] blur-2xl" },
]
const RINGS = [
  { cls: "left-[6%] top-[52%] size-56", style: "border-[oklch(0.84_0.14_88/0.18)]" },
  { cls: "right-[14%] top-[8%] size-72", style: "border-[oklch(0.7_0.1_235/0.16)]" },
  { cls: "right-[34%] bottom-[6%] size-32", style: "border-[oklch(0.84_0.14_88/0.14)]" },
]

export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {DISCS.map((d, i) => (
        <div key={i} className={`absolute rounded-full ${d.cls}`} />
      ))}
      {RINGS.map((r, i) => (
        <div key={i} className={`orb-ring absolute rounded-full border border-dashed ${r.cls} ${r.style}`} />
      ))}
    </div>
  )
}
