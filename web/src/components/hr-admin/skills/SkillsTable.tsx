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
  params: { categoryId, page, size },
  paginateFn,
  tableMeta,
  onDeleteSkill,
}: Props) {
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)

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
          <p className="mt-0.5 text-xs text-muted-foreground">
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

      {/* ── Single row delete confirm ─────────────────────────────────── */}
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
