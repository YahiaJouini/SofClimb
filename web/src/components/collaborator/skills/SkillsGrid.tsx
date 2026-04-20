import { useState, useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import Loader from "@/components/svg/Loader"
import Pagination from "@/components/global/Pagination"
import { SkillPill } from "./SkillPill"
import { SelectionActionBar } from "./SelectionActionBar"
import { ProficiencyDrawer } from "./ProficiencyDrawer"

import { useCategorySkills } from "@/hooks/query/useCategory"
import { useMySkills } from "@/hooks/query/collaborator/useCollaboratorSkills"
import { useSkillSelectionStore } from "@/store/useSkillSelectionStore"

import type { SkillsFiltersType } from "@/schema/filters"
import type { Skill } from "@/types/skill"

type Props = {
  params: SkillsFiltersType
  onPageChange: (page: number) => void
}

export function SkillsGrid({ params, onPageChange }: Props) {
  const { category_slug, page, size } = params

  const [drawerSkill, setDrawerSkill] = useState<Skill | null>(null)

  const selectionCount = useSkillSelectionStore((s) => s.selected.size)

  const { data, isLoading, isError } = useCategorySkills({
    slug: category_slug,
    page,
    size,
  })

  const { data: mySkills } = useMySkills()

  /** Set of skill slugs the user already has in their profile */
  const ownedSlugs = useMemo(() => {
    if (!mySkills) return new Set<string>()
    return new Set(mySkills.map((s) => s.slug))
  }, [mySkills])

  if (isLoading) {
    return (
      <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3">
        <Loader />
        <span className="text-xs">Loading skills...</span>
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
            No skills in this category
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Skills will appear here once added by HR.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Sticky action bar */}
        {selectionCount > 0 && <SelectionActionBar />}

        {/* Skill grid */}
        <div
          className="grid gap-2 p-4"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(15rem, 1fr))",
          }}
        >
          {data.items.map((skill) => (
            <SkillPill
              key={skill.id}
              skill={skill}
              isOwned={ownedSlugs.has(skill.slug)}
              onNameClick={() => setDrawerSkill(skill)}
            />
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div className="shrink-0 border-t border-border py-3">
        <Pagination
          page={data.page}
          pages={data.pages}
          hasNextPage={data.page < data.pages}
          hasPrevPage={data.page > 1}
          onPageChange={onPageChange}
        />
      </div>

      {/* Proficiency drawer */}
      <ProficiencyDrawer
        skill={drawerSkill}
        isOwned={drawerSkill ? ownedSlugs.has(drawerSkill.slug) : false}
        currentProficiency={
          drawerSkill
            ? (mySkills?.find((s) => s.slug === drawerSkill.slug)
                ?.proficiency_level ?? null)
            : null
        }
        onClose={() => setDrawerSkill(null)}
      />
    </div>
  )
}
