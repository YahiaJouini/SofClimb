/**
 * CvUpdateModal — Post-onboarding CV update wizard.
 *
 * Reuses the same step components as the onboarding wizard (CvUploadStep,
 * ProfileReviewStep, SkillMappingStep, FinalizationStep) but operates in
 * "update" mode. This mode:
 *   - Skips setup-choice and basic-info steps
 *   - Uses individual CRUD endpoints instead of the bulk onboard endpoint
 *   - Cross-references extracted skills against existing profile skills
 */

import { useCallback, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  useOnboardingStore,
  getVisibleSteps,
  type OnboardingStep,
} from "@/store/onboarding"
import { CvUploadStep } from "@/components/onboarding/CvUploadStep"
import { ProfileReviewStep } from "@/components/onboarding/ProfileReviewStep"
import { SkillMappingStep } from "@/components/onboarding/SkillMappingStep"
import { FinalizationStep } from "@/components/onboarding/FinalizationStep"

const STEP_COMPONENTS: Record<OnboardingStep, React.FC> = {
  "setup-choice": CvUploadStep, // fallback — never used in update mode
  "cv-upload": CvUploadStep,
  "basic-info": CvUploadStep, // fallback — never used in update mode
  "profile-review": ProfileReviewStep,
  "skill-mapping": SkillMappingStep,
  finalization: FinalizationStep,
}

const STEP_TITLES: Partial<Record<OnboardingStep, string>> = {
  "cv-upload": "Upload Your CV",
  "profile-review": "Review Extracted Data",
  "skill-mapping": "Map Your Skills",
  finalization: "Confirm Changes",
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CvUpdateModal({ open, onOpenChange }: Props) {
  const step = useOnboardingStore((s) => s.step)
  const mode = useOnboardingStore((s) => s.mode)
  const resetForUpdate = useOnboardingStore((s) => s.resetForUpdate)
  const reset = useOnboardingStore((s) => s.reset)

  // Initialize store for update mode when modal opens
  useEffect(() => {
    if (open) {
      resetForUpdate()
    }
  }, [open, resetForUpdate])

  // Track when store resets (finalization complete) to close the modal
  useEffect(() => {
    if (open && mode === "onboarding") {
      // Store was reset by finalization — close the modal
      onOpenChange(false)
    }
  }, [mode, open, onOpenChange])

  const handleClose = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        reset()
      }
      onOpenChange(nextOpen)
    },
    [reset, onOpenChange],
  )

  const StepComponent = STEP_COMPONENTS[step]
  const visibleSteps = getVisibleSteps("cv", "update")
  const currentIndex = visibleSteps.indexOf(step)
  const title = STEP_TITLES[step] ?? "Update Profile"

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="border-border flex max-h-[90vh] w-[90vw] max-w-[1000px] flex-col gap-0 overflow-hidden border p-0"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold leading-none tracking-tight">
                {title}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground mt-1 text-sm">
                Step {currentIndex + 1} of {visibleSteps.length}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5">
          <StepComponent />
        </div>
      </DialogContent>
    </Dialog>
  )
}
