import { useCategorySkills } from "@/hooks/query/useCategory"
import type { SkillsFiltersType } from "@/schema/page-filters"
import Pagination from "./Pagination"

type Props = {
  params: SkillsFiltersType
  paginateFn: (page: number) => void
}

export default function SkillsDisplay({ params, paginateFn }: Props) {
  const { categoryId, page, size } = params
  const { data, isLoading } = useCategorySkills({
    categoryId,
    page,
    size,
  })

  if (isLoading) return <div>Loading...</div>
  if (!data || !data.items.length) return <div>No skills found</div>

  return (
    <div>
      {data.items.map((skill) => {
        return (
          <div key={skill.id} className="border-border border-b p-4">
            <h3 className="text-lg font-semibold">{skill.name}</h3>
          </div>
        )
      })}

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
