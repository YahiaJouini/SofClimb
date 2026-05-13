import { useMemo } from "react"
import { Eye } from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import { isProfileReviewComplete } from "@/lib/onboarding-validation"
import { CvProfileReviewBody } from "@/components/global/CvProfileReviewBody"

export function ProfileReviewStep() {
  const store = useOnboardingStore()

  const canContinue = useMemo(
    () =>
      isProfileReviewComplete(
        store.educations,
        store.experiences,
        store.certifications,
        store.trainings,
      ),
    [
      store.educations,
      store.experiences,
      store.certifications,
      store.trainings,
    ],
  )

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Review Your Profile"
        subtitle="Everything extracted from your CV is listed below. Edit any entry, remove inaccuracies, or add missing items before moving to skills."
        align="left"
        icon={<Eye size={22} variant="Bold" color="currentColor" />}
      />

      <CvProfileReviewBody
        educations={store.educations}
        experiences={store.experiences}
        certifications={store.certifications}
        trainings={store.trainings}
        onAddEducation={store.addEducation}
        onUpdateEducation={store.updateEducation}
        onRemoveEducation={store.removeEducation}
        onAddExperience={store.addExperience}
        onUpdateExperience={store.updateExperience}
        onRemoveExperience={store.removeExperience}
        onAddCertification={store.addCertification}
        onUpdateCertification={store.updateCertification}
        onRemoveCertification={store.removeCertification}
        onAddTraining={store.addTraining}
        onUpdateTraining={store.updateTraining}
        onRemoveTraining={store.removeTraining}
      />

      <OnboardingFooter
        canContinue={canContinue}
        onNext={() => store.setStep("skill-mapping")}
        nextLabel="Continue to Skills"
      />
    </div>
  )
}
