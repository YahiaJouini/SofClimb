import { useCategorySkills } from "@/hooks/query/useCategory"
import { DataTable } from "@/components/ui/data-table"
import { columns } from "./columns"
import Pagination from "@/components/global/Pagination"
import Loader from "@/components/svg/Loader"
import { AlertCircle, Inbox } from "lucide-react"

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
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader />
        <span className="text-xs">Loading skills...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-destructive">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load skills.</span>
      </div>
    )
  }

  if (!data?.items || data.items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Inbox className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-foreground">No skills yet</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Add the first skill to this category.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* DataTable fills the card — it handles its own toolbar + table scroll internally */}
      <div className="flex-1 overflow-hidden">
        <DataTable
          columns={columns}
          data={data.items}
          meta={tableMeta}
          searchColumn="name"
          searchPlaceholder="Search skills..."
        />
      </div>

      {/* Pagination — pinned footer row inside the card */}
      <div className="shrink-0 border-t border-border px-4 py-3">
        <Pagination
          page={data.page}
          pages={data.pages}
          hasNextPage={data.page < data.pages}
          hasPrevPage={data.page > 1}
          onPageChange={paginateFn}
        />
      </div>
    </>
  )
}
