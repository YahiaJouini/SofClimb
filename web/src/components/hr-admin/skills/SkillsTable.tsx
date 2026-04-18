import { useCategorySkills } from "@/hooks/query/useCategory"
import { DataTable } from "@/components/ui/data-table"
import { columns } from "./columns"
import Pagination from "@/components/global/Pagination"

import type { Skill } from "@/types/skill"
import type { BaseTableMeta } from "@/types/global"
import type { SkillsFiltersType } from "@/schema/filters"

type Props = {
  params: SkillsFiltersType
  paginateFn: (page: number) => void
  tableMeta: BaseTableMeta<Skill>
}

export function SkillsTable({
  params: { categoryId, page, size },
  paginateFn,
  tableMeta,
}: Props) {
  const { data, isLoading, isError } = useCategorySkills({
    categoryId,
    page,
    size,
  })

  if (isLoading) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center gap-2">
        <p className="text-muted-foreground font-mono text-xs">
          FETCHING_SKILLS_DATA...
        </p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-destructive flex h-64 w-full items-center justify-center">
        <p className="text-sm font-medium">
          Failed to load skills for this category.
        </p>
      </div>
    )
  }

  if (!data?.items || data.items.length === 0) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center gap-1">
        <p className="text-foreground text-sm font-semibold">No Skills Found</p>
        <p className="text-muted-foreground text-xs">
          There are no skills associated with this category yet.
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-1 overflow-auto">
        <DataTable
          columns={columns}
          data={data.items}
          meta={tableMeta}
          searchColumn="name"
          searchPlaceholder="Search skills..."
        />
      </div>

      <div className="bg-card border-border border-t p-4">
        <Pagination
          page={data.page}
          pages={data.pages}
          hasNextPage={data.page < data.pages}
          hasPrevPage={data.page > 1}
          onPageChange={paginateFn}
        />
      </div>
    </div>
  )
}
