import { useState } from "react"
import { useCategorySkills } from "@/hooks/query/useCategory"
import { DataTable } from "@/components/ui/data-table"
import { columns } from "./columns"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import Loader from "@/components/svg/Loader"
import { AlertCircle, Inbox } from "lucide-react"

import type { Skill } from "@/types/skill"
import type { BaseTableMeta } from "@/types/global"
import type { SkillsFiltersType } from "@/schema/filters"

type Props = {
  params: SkillsFiltersType
  paginateFn: (page: number) => void
  tableMeta: Omit<BaseTableMeta<Skill>, "onDelete">
  onDeleteSkill: (id: number) => Promise<void>
}

export function SkillsTable({
  params: { category_slug, page, size },
  paginateFn,
  tableMeta,
  onDeleteSkill,
}: Props) {
  const [pendingDeleteId, setPendingDeleteId] = useState<Skill["id"] | null>(
    null,
  )

  const { data, isLoading, isError } = useCategorySkills({
    slug: category_slug,
    page,
    size,
  })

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
          <p className="text-foreground text-sm font-semibold">No skills yet</p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Add the first skill to this category.
          </p>
        </div>
      </div>
    )
  }

  const meta: BaseTableMeta<Skill> = {
    ...tableMeta,
    onDelete: (id) => setPendingDeleteId(id),
  }

  const isAdmin = tableMeta.userRole === "ADMIN"

  console.log("Rendering SkillsTable with pendingDeleteId:", pendingDeleteId)

  return (
    <>
      <div className="flex-1 overflow-hidden">
        <DataTable
          columns={columns}
          paginatedData={data}
          meta={meta}
          onPageChange={paginateFn}
          searchColumn="name"
          searchPlaceholder="Search skills..."
          enableRowSelection={isAdmin}
        />
      </div>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        title="Delete skill?"
        description="This will permanently remove the skill from this category. This action cannot be undone."
        confirmText="Delete"
        onConfirm={async () => {
          if (pendingDeleteId !== null) {
            await onDeleteSkill(pendingDeleteId)
            setPendingDeleteId(null)
          }
        }}
      />
    </>
  )
}
