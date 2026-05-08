import { useOnboardingStore, ONBOARDING_STEPS } from "@/store/onboarding"
import { TickCircle } from "iconsax-react"
import { cn } from "@/lib/utils"

const STEP_LABELS: Record<string, string> = {
  "setup-choice": "Welcome",
  "cv-upload": "Upload CV",
  "basic-info": "Your Name",
  "profile-review": "Review",
  "skill-mapping": "Skills",
  finalization: "Confirm",
}

export function StepIndicator() {
  const step = useOnboardingStore((s) => s.step)
  const setupMode = useOnboardingStore((s) => s.setupMode)

  // Filter steps based on path
  const visibleSteps = ONBOARDING_STEPS.filter((s) => {
    if (setupMode === "manual") {
      // Manual path: only show setup-choice and basic-info
      return s === "setup-choice" || s === "basic-info"
    }
    return true
  })

  const currentIndex = visibleSteps.indexOf(step)

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="flex items-center">
        {visibleSteps.map((s, i) => {
          const isDone = i < currentIndex
          const isActive = s === step
          const isLast = i === visibleSteps.length - 1

          return (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              {/* Step node */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300",
                    isDone &&
                      "border-primary bg-primary text-primary-foreground shadow-sm",
                    isActive &&
                      "border-primary bg-primary/10 text-primary ring-primary/20 scale-110 ring-4",
                    !isDone &&
                      !isActive &&
                      "border-muted-foreground/25 text-muted-foreground/40",
                  )}
                >
                  {isDone ? (
                    <TickCircle
                      size={16}
                      variant="Bold"
                      color="currentColor"
                    />
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={cn(
                    "hidden text-[10px] font-semibold whitespace-nowrap sm:block",
                    isActive && "text-foreground",
                    isDone && "text-primary",
                    !isDone && !isActive && "text-muted-foreground/40",
                  )}
                >
                  {STEP_LABELS[s]}
                </span>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="relative mx-1 mb-5 h-0.5 flex-1 overflow-hidden rounded-full sm:mx-2">
                  <div className="bg-muted-foreground/15 absolute inset-0" />
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out",
                      isDone ? "bg-primary w-full" : "w-0",
                    )}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
