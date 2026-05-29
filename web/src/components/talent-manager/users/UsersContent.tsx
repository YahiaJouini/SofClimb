import { useMemo } from "react"
import { InfoCircle, ProfileDelete } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getTalentPoolColumns } from "./columns"

import { useTalentPool } from "@/hooks/query/talent-manager/useTalentPool"
import { useDepartments, usePositions } from "@/hooks/query/admin/useAdminUsers"
import type { TalentPoolFiltersType } from "@/schema/filters"
import type { TalentPoolItem } from "@/types/talent-manager/talent-pool"

type Props = {
  params: TalentPoolFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onDepartmentChange: (departmentId: number | null) => void
  onPositionChange: (jobPositionId: number | null) => void
  onViewProfile: (item: TalentPoolItem) => void
  onVerifySkills: (item: TalentPoolItem) => void
}

export function UsersContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onDepartmentChange,
  onPositionChange,
  onViewProfile,
  onVerifySkills,
}: Props) {
  const { data, isFetching, isError } = useTalentPool({
    page: params.page,
    size: params.size,
    search: params.search,
    department_id: params.departmentId,
    job_position_id: params.jobPositionId,
    sort_by: params.sortBy,
    sort_order: params.sortOrder,
  })
  const { data: departments } = useDepartments()
  const { data: positions } = usePositions()

  const columns = useMemo(
    () => getTalentPoolColumns(onViewProfile, onVerifySkills),
    [onViewProfile, onVerifySkills],
  )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load talent pool.
        </span>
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
        isLoading={isFetching}
        toolbarSlot={
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={params.search}
              onSearchChange={onSearchChange}
              placeholder="Search by name or email..."
            />

            {/* Department filter */}
            <Select
              value={params.departmentId ? String(params.departmentId) : "ALL"}
              onValueChange={(v) =>
                onDepartmentChange(v === "ALL" ? null : Number(v))
              }
            >
              <SelectTrigger className="h-9 w-48 text-sm">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Departments</SelectItem>
                {departments?.map((dept) => (
                  <SelectItem key={dept.id} value={String(dept.id)}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Position filter */}
            <Select
              value={params.jobPositionId ? String(params.jobPositionId) : "ALL"}
              onValueChange={(v) =>
                onPositionChange(v === "ALL" ? null : Number(v))
              }
            >
              <SelectTrigger className="h-9 w-48 text-sm">
                <SelectValue placeholder="All Positions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Positions</SelectItem>
                {positions?.map((pos) => (
                  <SelectItem key={pos.id} value={String(pos.id)}>
                    {pos.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        emptyState={
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
              <ProfileDelete
                className="text-muted-foreground h-6 w-6"
                color="currentColor"
              />
            </div>
            <div className="text-center">
              <p className="text-foreground text-sm font-semibold">
                No collaborators found
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Try adjusting your filters.
              </p>
            </div>
          </div>
        }
      />
    </div>
  )
}
