import { useOnboardingStore, ONBOARDING_STEPS } from "@/store/onboarding"
import { TickCircle } from "iconsax-react"

const STEP_LABELS: Record<string, string> = {
  "basic-info": "Identity",
  "setup-choice": "Setup",
  "cv-upload": "Upload CV",
  "profile-review": "Review",
  "skill-mapping": "Skills",
  finalization: "Confirm",
}

export function StepIndicator() {
  const step = useOnboardingStore((s) => s.step)
  const setupMode = useOnboardingStore((s) => s.setupMode)

  // Filter steps based on path
  const visibleSteps = ONBOARDING_STEPS.filter((s) => {
    if (setupMode === "manual" && s === "cv-upload") return false
    if (setupMode === "manual" && s === "profile-review") return false
    if (setupMode === "manual" && s === "skill-mapping") return false
    if (setupMode === "manual" && s === "finalization") return false
    return true
  })

  const currentIndex = visibleSteps.indexOf(step)

  return (
    <div className="flex items-center justify-center gap-2">
      {visibleSteps.map((s, i) => {
        const isDone = i < currentIndex
        const isActive = s === step

        return (
          <div key={s} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div
                className={`flex size-7 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all duration-300 ${
                  isDone
                    ? "border-primary bg-primary text-primary-foreground"
                    : isActive
                      ? "border-primary text-primary scale-110"
                      : "border-muted-foreground/30 text-muted-foreground/50"
                }`}
              >
                {isDone ? <TickCircle size={14} variant="Bold" /> : i + 1}
              </div>
              <span
                className={`hidden text-xs font-medium sm:inline ${
                  isActive
                    ? "text-foreground"
                    : isDone
                      ? "text-primary"
                      : "text-muted-foreground/50"
                }`}
              >
                {STEP_LABELS[s]}
              </span>
            </div>
            {i < visibleSteps.length - 1 && (
              <div
                className={`h-px w-6 transition-colors duration-300 ${
                  isDone ? "bg-primary" : "bg-muted-foreground/20"
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
