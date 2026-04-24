import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { getColumns } from "./columns"

import { useSkills } from "@/hooks/query/useSkill"
import { useAuthStore } from "@/store/auth"
import type { SkillsFiltersType } from "@/schema/filters"
import type { Skill } from "@/types/skill"

type Props = {
  params: SkillsFiltersType
  onPageChange: (page: number) => void
  onEdit: (skill: Skill) => void
  onDelete: (id: Skill["id"]) => void
}

export function SkillsContent({
  params,
  onPageChange,
  onEdit,
  onDelete,
}: Props) {
  const { size } = params

  const userRole = useAuthStore((s) => s.user?.system_role)
  const isAdmin = userRole === "ADMIN"

  const { data, isLoading, isError } = useSkills(params)

  const columns = useMemo(
    () => getColumns(userRole, onEdit, onDelete),
    [userRole, onEdit, onDelete],
  )

  if (isLoading)
    return (
      <div className="flex-1 overflow-hidden">
        <DataTableLoader rowCount={size} />
      </div>
    )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load skills.</span>
      </div>
    )

  if (!data?.items || data.items.length === 0)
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

  return (
    <div className="flex-1 overflow-hidden">
      <DataTable
        columns={columns}
        data={data.items}
        total={data.total}
        page={data.page}
        pageSize={data.size}
        pages={data.pages}
        onPageChange={onPageChange}
        searchColumn="name"
        searchPlaceholder="Search skills..."
        enableRowSelection={isAdmin}
        initialColumnVisibility={{ updated_by: false }}
      />
    </div>
  )
}
