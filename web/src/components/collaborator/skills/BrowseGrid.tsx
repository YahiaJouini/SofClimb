import { useState } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import Pagination from "@/components/global/Pagination"
import { SkillGridSkeleton } from "@/components/skeleton/SkillGridSkeleton"
import { SkillPill } from "./SkillPill"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import { useCollaboratorBrowse } from "@/hooks/query/useSkill"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import { SelectionChipBar } from "./SelectionChipBar"

import type { CollaboratorSkillsFiltersType } from "@/schema/filters"
import type { Skill } from "@/types/skill"

type Props = {
  params: CollaboratorSkillsFiltersType
  onPageChange: (page: number) => void
}

export function BrowseGrid({ params, onPageChange }: Props) {
  const { category_slug, page, size } = params

  const [drawerSkill, setDrawerSkill] = useState<Skill | null>(null)

  const selectedSkills = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)

  const { data, isLoading, isError } = useCollaboratorBrowse({
    category_slug,
    page,
    size,
  })

  if (isLoading) {
    return (
      <div className="mb-16 flex-1 overflow-y-auto p-4 md:p-6">
        <SkillGridSkeleton />
      </div>
    )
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
          className="grid gap-3 p-5"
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

      {/* Sticky Chip Footer */}
      {Object.keys(selectedSkills).length > 0 && (
        <div className="border-border bg-card/95 shrink-0 border-t px-5 py-2.5 backdrop-blur-sm">
          <SelectionChipBar />
        </div>
      )}

      {/* Pagination Footer */}
      {(data.pages > 1 || page > 1) && (
        <div className="border-border bg-card shrink-0 border-t p-3">
          <Pagination
            page={data.page}
            pages={data.pages}
            hasNextPage={data.page < data.pages}
            hasPrevPage={data.page > 1}
            onPageChange={onPageChange}
          />
        </div>
      )}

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
