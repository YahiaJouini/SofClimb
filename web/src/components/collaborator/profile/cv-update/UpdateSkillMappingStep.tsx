import { Flash } from "iconsax-react"

import { useCvProfileUpdateStore } from "@/store/cvProfileUpdate"
import { Button } from "@/components/ui/button"
import Header from "@/components/auth/Header"
import { CvSkillMappingBody } from "@/components/global/CvSkillMappingBody"

export function UpdateSkillMappingStep() {
  const store = useCvProfileUpdateStore()

  const allUnmappedResolved = store.unmappedSkills.every(
    (u) => u.action !== "pending",
  )

  const newMappedSkills = store.mappedSkills.filter((s) => !s.alreadyOwned)
  const newSkillCount = newMappedSkills.length

  // Allow proceeding as long as the user has resolved unmapped skills
  // OR there are no unmapped skills at all. Having mapped skills (new or owned)
  // is not a prerequisite — other sections may carry the update.
  const canContinue = allUnmappedResolved || store.unmappedSkills.length === 0

  const handleDismissUnmapped = (name: string) => {
    store.setUnmappedSkills(store.unmappedSkills.filter((u) => u.name !== name))
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Map Your Skills"
        subtitle="Skills already in your profile are shown as owned. Set proficiency for new skills extracted from your CV."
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
        showOwnedSection={true}
      />

      <div className="flex justify-end gap-3 border-t pt-4">
        <Button type="button" variant="ghost" onClick={() => store.goBack()}>
          Back
        </Button>
        <Button onClick={() => store.goNext()} disabled={!canContinue}>
          Review & Submit
        </Button>
      </div>
    </div>
  )
}
