import { createFileRoute, redirect } from "@tanstack/react-router"
import { useAuthStore } from "@/store/auth"
import {
  useOnboardingStore,
  getVisibleSteps,
  type OnboardingStep,
} from "@/store/onboarding"

import { BasicInfoStep } from "@/components/onboarding/BasicInfoStep"
import { SetupChoiceStep } from "@/components/onboarding/SetupChoiceStep"
import { CvUploadStep } from "@/components/onboarding/CvUploadStep"
import { ProfileReviewStep } from "@/components/onboarding/ProfileReviewStep"
import { SkillMappingStep } from "@/components/onboarding/SkillMappingStep"
import { FinalizationStep } from "@/components/onboarding/FinalizationStep"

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
            : "/talent-manager/overview",
      })
    }
  },
  staticData: { title: "Onboarding" },
  component: Onboarding,
})

const STEP_COMPONENTS: Record<OnboardingStep, React.FC> = {
  "setup-choice": SetupChoiceStep,
  "cv-upload": CvUploadStep,
  "basic-info": BasicInfoStep,
  "profile-review": ProfileReviewStep,
  "skill-mapping": SkillMappingStep,
  finalization: FinalizationStep,
}

function Onboarding() {
  const step = useOnboardingStore((s) => s.step)
  const setupMode = useOnboardingStore((s) => s.setupMode)
  const StepComponent = STEP_COMPONENTS[step]

  const visibleSteps = getVisibleSteps(setupMode)
  const currentIndex = visibleSteps.indexOf(step)

  return (
    <div className="flex min-h-full flex-col">
      {/* Step counter label */}
      {visibleSteps.length > 1 && (
        <p className="text-primary mb-3 text-[11px] font-bold tracking-widest uppercase">
          {currentIndex === visibleSteps.length - 1
            ? "Last Step"
            : `Step ${currentIndex + 1} of ${visibleSteps.length}`}
        </p>
      )}

      {/* Step content */}
      <div className="flex flex-1 flex-col">
        <StepComponent />
      </div>
    </div>
  )
}
