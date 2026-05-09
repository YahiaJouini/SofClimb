import { useMemo } from "react"
import { AlertCircle } from "lucide-react"
import { ProfileDelete } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { getColumns } from "./columns"
import { useAdminUsers } from "@/hooks/query/admin/useAdminUsers"
import { useDepartments, usePositions } from "@/hooks/query/admin/useAdminUsers"
import type { AdminUsersFiltersType } from "@/schema/filters"
import { SYSTEM_ROLES } from "@/config/constants"
import type { SystemRole } from "@/types/user"
import type { AdminUser } from "@/types/admin/user"

type Props = {
  params: AdminUsersFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onRoleChange: (role: string | null) => void
  onDepartmentChange: (departmentId: number | null) => void
  onPositionChange: (jobPositionId: number | null) => void
  onEdit: (user: AdminUser) => void
  onDelete: (id: AdminUser["id"]) => void
}

export function UsersContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onRoleChange,
  onDepartmentChange,
  onPositionChange,
  onEdit,
  onDelete,
}: Props) {
  const { data, isFetching, isError } = useAdminUsers(params)
  const { data: departments } = useDepartments()
  const { data: positions } = usePositions()

  const columns = useMemo(() => getColumns(onEdit, onDelete), [onEdit, onDelete])

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load users.</span>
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

            {/* Role filter */}
            <Select
              value={params.role ?? "ALL"}
              onValueChange={(v) => onRoleChange(v === "ALL" ? null : v)}
            >
              <SelectTrigger className="h-9 w-42 text-sm">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                {(Object.keys(SYSTEM_ROLES) as SystemRole[]).map((role) => (
                  <SelectItem key={role} value={role}>
                    {SYSTEM_ROLES[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Department filter */}
            <Select
              value={
                params.departmentId ? String(params.departmentId) : "ALL"
              }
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
              value={
                params.jobPositionId ? String(params.jobPositionId) : "ALL"
              }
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
                No users found
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Try adjusting your filters or create a new user.
              </p>
            </div>
          </div>
        }
      />
    </div>
  )
}
