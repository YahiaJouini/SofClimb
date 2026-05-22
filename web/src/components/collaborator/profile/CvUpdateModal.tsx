import { useEffect } from "react"
import { BaseDialog } from "@/components/global/BaseDialog"
import {
  useCvProfileUpdateStore,
  CV_UPDATE_STEPS,
  type CvUpdateStep,
} from "@/store/cvProfileUpdate"
import { UpdateUploadStep } from "./cv-update/UpdateUploadStep"
import { UpdateSectionSelectStep } from "./cv-update/UpdateSectionSelectStep"
import { UpdateBasicInfoStep } from "./cv-update/UpdateBasicInfoStep"
import { UpdateReviewStep } from "./cv-update/UpdateReviewStep"
import { UpdateSkillMappingStep } from "./cv-update/UpdateSkillMappingStep"
import { UpdateFinalizeStep } from "./cv-update/UpdateFinalizeStep"

const STEP_COMPONENTS: Record<CvUpdateStep, React.FC> = {
  upload: UpdateUploadStep,
  "section-select": UpdateSectionSelectStep,
  "basic-info": UpdateBasicInfoStep,
  "profile-review": UpdateReviewStep,
  "skill-mapping": UpdateSkillMappingStep,
  finalization: UpdateFinalizeStep,
}

const STEP_TITLES: Record<CvUpdateStep, string> = {
  upload: "Upload Your CV",
  "section-select": "Choose Sections to Update",
  "basic-info": "Review Basic Info",
  "profile-review": "Review Extracted Data",
  "skill-mapping": "Map Your Skills",
  finalization: "Confirm Changes",
}

export function CvUpdateModal() {
  const isOpen = useCvProfileUpdateStore((s) => s.isOpen)
  const setIsOpen = useCvProfileUpdateStore((s) => s.setIsOpen)
  const step = useCvProfileUpdateStore((s) => s.step)
  const reset = useCvProfileUpdateStore((s) => s.reset)

  // Clear store when closed to prevent stale state on next open
  useEffect(() => {
    if (!isOpen) {
      // Small timeout to allow exit animation to finish
      const t = setTimeout(() => reset(), 300)
      return () => clearTimeout(t)
    }
  }, [isOpen, reset])

  const StepComponent = STEP_COMPONENTS[step]
  const currentIndex = CV_UPDATE_STEPS.indexOf(step)
  const title = STEP_TITLES[step]
  const description = `Step ${currentIndex + 1} of ${CV_UPDATE_STEPS.length}`

  return (
    <BaseDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={title}
      description={description}
      className="w-[75vw] max-w-[1200px]"
      onInteractOutside={(e) => e.preventDefault()}
    >
      <StepComponent />
    </BaseDialog>
  )
}

