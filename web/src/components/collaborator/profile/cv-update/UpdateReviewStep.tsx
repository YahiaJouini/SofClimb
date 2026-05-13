import { useMemo } from "react"
import { Eye } from "iconsax-react"

import { useCvProfileUpdateStore } from "@/store/cvProfileUpdate"
import { Button } from "@/components/ui/button"
import Header from "@/components/auth/Header"
import { isProfileReviewComplete } from "@/lib/onboarding-validation"
import { CvProfileReviewBody } from "@/components/global/CvProfileReviewBody"

export function UpdateReviewStep() {
  const store = useCvProfileUpdateStore()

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

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="ghost" onClick={() => store.goBack()}>
          Back
        </Button>
        <Button onClick={() => store.goNext()} disabled={!canContinue}>
          Continue to Skills
        </Button>
      </div>
    </div>
  )
}
