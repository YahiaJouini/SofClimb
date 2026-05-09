import { useState, useMemo, useCallback } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Building3, Add } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import { DepartmentDialog } from "@/components/admin/departments/DepartmentDialog"
import { getColumns } from "@/components/admin/departments/columns"
import { useDepartments } from "@/hooks/query/admin/useAdminUsers"
import {
  useCreateDepartment,
  useUpdateDepartment,
  useDeleteDepartment,
} from "@/hooks/mutations/admin/useAdminUserMutations"
import type { Department } from "@/types/admin/user"

export const Route = createFileRoute("/_protected/_admin/admin/departments")({
  staticData: { title: "Departments" },
  component: DepartmentsPage,
})

function DepartmentsPage() {
  const { data: departments, isFetching, isError } = useDepartments()

  const [searchTerm, setSearchTerm] = useState<string | null>(null)
  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    department?: Department
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<
    Department["id"] | null
  >(null)

  const { mutateAsync: createDept } = useCreateDepartment()
  const { mutateAsync: updateDept } = useUpdateDepartment()
  const { mutateAsync: deleteDept } = useDeleteDepartment()

  const closeDialog = () => setDialogState({ mode: null })

  const handleEdit = useCallback(
    (dept: Department) => setDialogState({ mode: "edit", department: dept }),
    [],
  )
  const handleDelete = useCallback(
    (id: Department["id"]) => setPendingDeleteId(id),
    [],
  )

  const columns = useMemo(
    () => getColumns(handleEdit, handleDelete),
    [handleEdit, handleDelete],
  )

  // Client-side search filter (departments are a small reference list)
  const filtered = useMemo(() => {
    if (!departments) return []
    if (!searchTerm) return departments
    const lower = searchTerm.toLowerCase()
    return departments.filter((d) => d.name.toLowerCase().includes(lower))
  }, [departments, searchTerm])

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Departments"
        description="Manage organizational departments. Deleting a department will unassign its users."
        icon={Building3}
        actions={
          <Button
            onClick={() => setDialogState({ mode: "create" })}
            className="shadow-sm transition-all hover:shadow-md"
          >
            <Add variant="Outline" color="currentColor" size="18" />
            Add Department
          </Button>
        }
      />

      <div className="flex-1 overflow-hidden">
        <DataTable
          columns={columns}
          data={filtered}
          total={filtered.length}
          page={1}
          pageSize={filtered.length || 10}
          pages={1}
          onPageChange={() => {}}
          enableRowSelection={false}
          isLoading={isFetching}
          toolbarSlot={
            <SearchInput
              value={searchTerm}
              onSearchChange={setSearchTerm}
              placeholder="Search departments…"
            />
          }
          emptyState={
            isError ? (
              <span className="text-destructive text-sm font-medium">
                Failed to load departments.
              </span>
            ) : undefined
          }
        />
      </div>

      {dialogState.mode === "create" && (
        <DepartmentDialog
          key="create-dept"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          onCreate={async (payload) => {
            await createDept(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.department && (
        <DepartmentDialog
          key={`edit-${dialogState.department.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.department}
          onUpdate={async (payload) => {
            await updateDept({ id: dialogState.department!.id, payload })
            closeDialog()
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        resourceName="Department"
        title="Delete department?"
        description="Users currently assigned to this department will become unassigned. This action cannot be undone."
        confirmText="Delete"
        successMessage="Department deleted!"
        onConfirm={() => deleteDept(pendingDeleteId!)}
      />
    </div>
  )
}
