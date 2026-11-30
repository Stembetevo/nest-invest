import type { OnboardingStep } from "@/lib/income"
import { ONBOARDING_STEP_COUNT, ONBOARDING_STEPS } from "@/lib/onboarding"
import { cn } from "@/lib/utils"

/** Three segments that fill in as you go, with the step name beside the count. */
export function StepProgress({ step }: { step: OnboardingStep }) {
  const label = `Step ${step} of ${ONBOARDING_STEP_COUNT}`
  return (
    <div className="space-y-3">
      <div className="mono-label flex items-center justify-between text-[0.66rem]">
        <span className="text-[var(--gold)]">{label}</span>
        <span className="text-muted-foreground">{ONBOARDING_STEPS[step]}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuemin={1}
        aria-valuemax={ONBOARDING_STEP_COUNT}
        aria-valuenow={step}
        aria-valuetext={`${label}: ${ONBOARDING_STEPS[step]}`}
        className="flex gap-2"
      >
        {Array.from({ length: ONBOARDING_STEP_COUNT }, (_, index) => (
          <span key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <span
              className={cn(
                "block h-full origin-left rounded-full bg-[var(--gold)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                index < step ? "scale-x-100" : "scale-x-0"
              )}
            />
          </span>
        ))}
      </div>
    </div>
  )
}
