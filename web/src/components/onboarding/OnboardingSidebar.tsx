import {
  useOnboardingStore,
  getVisibleSteps,
  type OnboardingStep,
} from "@/store/onboarding"
import {
  Home2,
  DocumentUpload,
  User,
  Eye,
  Flash,
  TickCircle,
  InfoCircle,
} from "iconsax-react"
import { cn } from "@/lib/utils"

const STEP_META: Record<
  OnboardingStep,
  { label: string; icon: React.ElementType; description: string }
> = {
  "setup-choice": {
    label: "Setup Method",
    icon: Home2,
    description: "Choose how you'd like to set up your professional profile.",
  },
  "cv-upload": {
    label: "Upload CV",
    icon: DocumentUpload,
    description:
      "Upload your resume and let AI extract your profile data automatically.",
  },
  "basic-info": {
    label: "Your Name",
    icon: User,
    description: "Confirm or enter your first and last name.",
  },
  "profile-review": {
    label: "Review Profile",
    icon: Eye,
    description:
      "Review and edit your extracted education, experience, and certifications.",
  },
  "skill-mapping": {
    label: "Skills Mapping",
    icon: Flash,
    description:
      "Set proficiency levels for matched skills and resolve unrecognised ones.",
  },
  finalization: {
    label: "Confirmation",
    icon: TickCircle,
    description: "Review your profile summary and complete the onboarding.",
  },
}

export function OnboardingSidebar() {
  const step = useOnboardingStore((s) => s.step)
  const setupMode = useOnboardingStore((s) => s.setupMode)
  const mode = useOnboardingStore((s) => s.mode)
  const visibleSteps = getVisibleSteps(setupMode, mode)
  const currentIndex = visibleSteps.indexOf(step)

  return (
    <div className="flex h-full flex-col p-10">
      {/* Intro text */}
      <div className="mb-8 flex items-start gap-2.5">
        <InfoCircle size={16} className="text-muted-foreground mt-0.5 shrink-0" color="currentColor" />
        <p className="text-muted-foreground text-xs leading-relaxed">
          Get started by setting up your professional profile and skills to match
          company opportunities.
        </p>
      </div>

      {/* Vertical step list */}
      <nav className="flex flex-col" role="list">
        {visibleSteps.map((s, i) => {
          const isDone = i < currentIndex
          const isActive = s === step
          const isLast = i === visibleSteps.length - 1
          const meta = STEP_META[s]
          const Icon = meta.icon

          return (
            <div key={s} className="flex group" role="listitem">
              {/* Icon column with connecting line */}
              <div className="mr-4 flex flex-col items-center">
                {/* Step circle */}
              <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-150",
                    isDone && "bg-primary text-primary-foreground",
                    isActive && "bg-primary text-primary-foreground shadow-md shadow-primary/20",
                    !isDone && !isActive && "bg-background border border-border text-muted-foreground/40"
                  )}
                >
                  {isDone ? (
                    <TickCircle size={20} variant="Bold" color="currentColor" />
                  ) : (
                    <Icon
                      size={20}
                      variant={isActive ? "Bold" : "Linear"}
                      color="currentColor"
                    />
                  )}
                </div>

                {/* Connecting line */}
                {!isLast && (
                  <div
                    className={cn(
                      "my-1.5 w-px flex-1 rounded-full transition-colors duration-300",
                      isDone ? "bg-primary/30" : "bg-border",
                    )}
                  />
                )}
              </div>

              {/* Text column */}
              <div className={cn("pb-6 pt-0.5", isLast && "pb-0")}>
                <p
                  className={cn(
                    "text-[15px] font-semibold leading-tight transition-colors duration-200",
                    isActive && "text-foreground",
                    isDone && "text-foreground",
                    !isDone && !isActive && "text-muted-foreground/60"
                  )}
                >
                  {meta.label}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs leading-relaxed transition-colors duration-200",
                    isActive || isDone
                      ? "text-muted-foreground"
                      : "text-muted-foreground/40",
                  )}
                >
                  {meta.description}
                </p>
              </div>
            </div>
          )
        })}
      </nav>
    </div>
  )
}
