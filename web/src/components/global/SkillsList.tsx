import { useCategorySkills } from "@/hooks/query/useCategory"
import Pagination from "./Pagination"
import { SkillItem } from "./SkillItem"
import type { Skill } from "@/types/skill"

type Props = {
  categoryId: number
  page: number
  paginateFn: (page: number) => void
  renderSkillAction: (skill: Skill) => React.ReactNode
  showAdminTags?: boolean
}

export function SkillsList({
  categoryId,
  page,
  paginateFn,
  renderSkillAction,
  showAdminTags,
}: Props) {
  const { data, isLoading } = useCategorySkills({ categoryId, page })

  if (isLoading) return <div className="p-8 text-center">Loading skills...</div>
  if (!data?.items.length)
    return <div className="p-8 text-center">No skills found.</div>

  return (
    <div className="flex flex-col">
      <div className="border-border flex flex-col border-t">
        {data.items.map((skill) => (
          <SkillItem
            key={skill.id}
            skill={skill}
            showAdminTag={showAdminTags}
            action={renderSkillAction(skill)}
          />
        ))}
      </div>

      <Pagination
        page={data.page}
        pages={data.pages}
        hasNextPage={data.page < data.pages}
        hasPrevPage={data.page > 1}
        onPageChange={paginateFn}
      />
    </div>
  )
}
