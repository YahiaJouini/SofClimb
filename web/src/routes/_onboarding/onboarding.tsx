import { createFileRoute, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import { useOnboardingStore } from "@/store/onboarding"

import { StepIndicator } from "@/components/onboarding/StepIndicator"
import { BasicInfoStep } from "@/components/onboarding/BasicInfoStep"
import { SetupChoiceStep } from "@/components/onboarding/SetupChoiceStep"
import { CvUploadStep } from "@/components/onboarding/CvUploadStep"
import { ProfileReviewStep } from "@/components/onboarding/ProfileReviewStep"
import { SkillMappingStep } from "@/components/onboarding/SkillMappingStep"
import { FinalizationStep } from "@/components/onboarding/FinalizationStep"
import type { OnboardingStep } from "@/store/onboarding"

export const Route = createFileRoute("/_onboarding/onboarding")({
  beforeLoad: () => {
    const { accessToken, user } = useAuthStore.getState()
    if (!accessToken) {
      throw redirect({ to: "/sign-in" })
    }
    if (user?.is_onboarded) {
      throw redirect({
        to:
          user.system_role === "COLLABORATOR"
            ? "/collaborator/overview"
            : "/hr/overview",
      })
    }
  },
  component: Onboarding,
})

const STEP_COMPONENTS: Record<OnboardingStep, React.FC> = {
  "basic-info": BasicInfoStep,
  "setup-choice": SetupChoiceStep,
  "cv-upload": CvUploadStep,
  "profile-review": ProfileReviewStep,
  "skill-mapping": SkillMappingStep,
  finalization: FinalizationStep,
}

function Onboarding() {
  const step = useOnboardingStore((s) => s.step)
  const StepComponent = STEP_COMPONENTS[step]

  return (
    <div className="flex flex-col gap-6">
      <StepIndicator />
      <StepComponent />
    </div>
  )
}
