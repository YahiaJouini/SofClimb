import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { TableSearchInput } from "@/components/global/TableSearchInput"
import { getColumns } from "./columns"

import { useHRSkills } from "@/hooks/query/hr/useSkills"
import { useAuthStore } from "@/store/auth"
import type { SkillsFiltersType } from "@/schema/filters"
import type { HRSkill } from "@/types/hr/skill"

type Props = {
  params: SkillsFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onEdit: (skill: HRSkill) => void
  onDelete: (id: HRSkill["id"]) => void
}

export function SkillsContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onEdit,
  onDelete,
}: Props) {

  const userRole = useAuthStore((s) => s.user?.system_role)

  const { data, isLoading, isError } = useHRSkills(params)

  const columns = useMemo(
    () => getColumns(userRole, onEdit, onDelete),
    [userRole, onEdit, onDelete],
  )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load skills.</span>
      </div>
    )

  return (
    <div className="flex-1 overflow-hidden">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        page={data?.page ?? 1}
        pageSize={data?.size ?? 10}
        pages={data?.pages ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        enableRowSelection={false}
        initialColumnVisibility={{ updated_by: false }}
        isLoading={isLoading}
        toolbarSlot={
          <TableSearchInput
            value={params.search}
            onSearchChange={onSearchChange}
            placeholder="Search skills..."
          />
        }
        emptyState={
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
        }
      />
    </div>
  )
}
