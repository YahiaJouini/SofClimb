import { useState } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import Pagination from "@/components/global/Pagination"
import { SkillGridSkeleton } from "@/components/skeleton/SkillGridSkeleton"
import { SkillPill } from "./SkillPill"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import { useCollaboratorBrowse } from "@/hooks/query/useSkill"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import { SelectionChipBar } from "./SelectionChipBar"
import { Button } from "@/components/ui/button"
import { Add } from "iconsax-react"
import { toast } from "react-hot-toast"
import { useAddSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"

import type { CollaboratorSkillsFiltersType } from "@/schema/filters"
import type { Skill } from "@/types/skill"

type Props = {
  params: CollaboratorSkillsFiltersType
  onPageChange: (page: number) => void
}

export function BrowseGrid({ params, onPageChange }: Props) {
  const { page } = params

  const [drawerSkill, setDrawerSkill] = useState<Skill | null>(null)

  const selectedSkills = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)
  const clearSkills = useCollaboratorSkillsStore((s) => s.clear)

  const { data, isLoading, isError } = useCollaboratorBrowse(params)
  const { mutateAsync: addSkills, isPending: isAdding } = useAddSkills()

  const handleBulkAdd = async () => {
    const selectedItems = Object.values(selectedSkills)
    if (selectedItems.length === 0) return

    const toastId = toast.loading("Adding skills...")
    try {
      const payload = selectedItems.map((s) => ({
        skill_id: s.id,
        proficiency_level: s.proficiency,
      }))

      await addSkills({ skills: payload })
      toast.success(`${selectedItems.length} skill(s) added to your profile!`, {
        id: toastId,
      })
      clearSkills()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to add skills."
      toast.error(message, { id: toastId })
    }
  }

  if (isLoading) {
    return <SkillGridSkeleton />
  }

  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load skills.</span>
      </div>
    )
  }

  if (!data?.items || data.items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
          <Inbox className="text-muted-foreground h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No skills available
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            You've added all skills in this category or none exist yet.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Skill grid */}
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
          }}
        >
          {data.items.map((skill) => {
            const isSelected = !!selectedSkills[skill.id]
            return (
              <SkillPill
                key={skill.id}
                skill={skill}
                isSelected={isSelected}
                proficiency={
                  isSelected ? selectedSkills[skill.id].proficiency : null
                }
                onToggle={() => toggleSkill(skill.id, skill.name)}
                onTriggerDrawer={() => setDrawerSkill(skill)}
              />
            )
          })}
        </div>
      </div>

      {/* Footer Wrapper - mt-auto forces it to the bottom */}
      <div className="mt-auto flex shrink-0 flex-col">
        {Object.keys(selectedSkills).length > 0 && (
          <div className="border-border bg-card/95 flex items-center justify-between border-t px-5 py-2.5 backdrop-blur-sm gap-4">
            <SelectionChipBar />
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => clearSkills()}
                disabled={isAdding}
              >
                Clear All
              </Button>
              <Button
                onClick={handleBulkAdd}
                disabled={isAdding}
                className="gap-2"
              >
                <Add size="18" variant="Outline" color="currentColor" />
                {isAdding ? "Adding..." : `Add Selected`}
              </Button>
            </div>
          </div>
        )}

        {/* Pagination Footer */}
        {(data.pages > 1 || page > 1) && (
          <div className="border-border bg-card border-t p-3">
            <Pagination
              page={data.page}
              pages={data.pages}
              hasNextPage={data.page < data.pages}
              hasPrevPage={data.page > 1}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>

      {/* Proficiency drawer */}
      <ProficiencyDrawer
        open={drawerSkill !== null}
        skillName={drawerSkill?.name}
        currentProficiency={
          drawerSkill && selectedSkills[drawerSkill.id]
            ? selectedSkills[drawerSkill.id].proficiency
            : null
        }
        onClose={() => setDrawerSkill(null)}
        onSubmit={(level) => {
          if (drawerSkill) {
            useCollaboratorSkillsStore
              .getState()
              .setProficiency(drawerSkill.id, level)
            setDrawerSkill(null)
          }
        }}
      />
    </div>
  )
}
