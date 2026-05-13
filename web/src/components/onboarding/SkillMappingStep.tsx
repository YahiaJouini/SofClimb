import { Flash } from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import { CvSkillMappingBody } from "@/components/global/CvSkillMappingBody"

export function SkillMappingStep() {
  const store = useOnboardingStore()

  const allUnmappedResolved = store.unmappedSkills.every(
    (u) => u.action !== "pending",
  )

  const canContinue = store.mappedSkills.length > 0 || allUnmappedResolved

  const handleDismissUnmapped = (name: string) => {
    store.setUnmappedSkills(store.unmappedSkills.filter((u) => u.name !== name))
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Map Your Skills"
        subtitle="Set proficiency levels for skills matched from your CV, and decide what to do with any that aren't yet in the company catalog."
        align="left"
        icon={<Flash size={22} variant="Bold" color="currentColor" />}
      />

      <CvSkillMappingBody
        mappedSkills={store.mappedSkills}
        unmappedSkills={store.unmappedSkills}
        onUpdateProficiency={store.updateSkillProficiency}
        onRemoveMapping={store.removeMapping}
        onResolveUnmapped={store.resolveUnmapped}
        onDismissUnmapped={handleDismissUnmapped}
        showOwnedSection={false}
      />

      <OnboardingFooter
        canContinue={canContinue}
        onNext={() => store.setStep("finalization")}
        nextLabel="Review & Submit"
      />
    </div>
  )
}
