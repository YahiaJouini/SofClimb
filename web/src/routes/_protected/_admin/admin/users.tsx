import { adminUsersFiltersSchema } from "@/schema/filters"
import { createFileRoute } from "@tanstack/react-router"
import { useState, useCallback } from "react"
import { People, Add, DocumentUpload } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { UsersContent } from "@/components/admin/users/UsersContent"
import { UserDialog } from "@/components/admin/users/UserDialog"
import { CsvImportDialog } from "@/components/admin/users/CsvImportDialog"
import {
  useCreateAdminUser,
  useUpdateAdminUser,
  useDeleteAdminUser,
} from "@/hooks/mutations/admin/useAdminUserMutations"
import type { AdminUsersFiltersType } from "@/schema/filters"
import type { AdminUser } from "@/types/admin/user"

export const Route = createFileRoute("/_protected/_admin/admin/users")({
  staticData: { title: "User Management" },
  validateSearch: (search) => adminUsersFiltersSchema.parse(search),
  component: AdminUsersPage,
})

function AdminUsersPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    user?: AdminUser
  }>({ mode: null })
  const [csvOpen, setCsvOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<
    AdminUser["id"] | null
  >(null)

  const { mutateAsync: createUser } = useCreateAdminUser()
  const { mutateAsync: updateUser } = useUpdateAdminUser()
  const { mutateAsync: deleteUser } = useDeleteAdminUser()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<AdminUsersFiltersType>) => {
    navigate({ search: (prev) => ({ ...prev, ...patch }) })
  }

  const handleEdit = useCallback(
    (user: AdminUser) => setDialogState({ mode: "edit", user }),
    [],
  )

  const handleDelete = useCallback(
    (id: AdminUser["id"]) => setPendingDeleteId(id),
    [],
  )

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="User Management"
        description="Provision and manage platform user accounts across all system roles."
        icon={People}
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setCsvOpen(true)}
              className="shadow-sm transition-all hover:shadow-md"
            >
              <DocumentUpload
                variant="Outline"
                color="currentColor"
                size="18"
              />
              Import CSV
            </Button>
            <Button
              onClick={() => setDialogState({ mode: "create" })}
              className="shadow-sm transition-all hover:shadow-md"
            >
              <Add variant="Outline" color="currentColor" size="18" />
              Add User
            </Button>
          </div>
        }
      />

      <UsersContent
        params={search}
        onPageChange={(page) => updateSearch({ page })}
        onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
        onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
        onRoleChange={(role) => updateSearch({ role, page: 1 })}
        onDepartmentChange={(departmentId) =>
          updateSearch({ departmentId, page: 1 })
        }
        onPositionChange={(jobPositionId) =>
          updateSearch({ jobPositionId, page: 1 })
        }
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {dialogState.mode === "create" && (
        <UserDialog
          key="create-user"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          onCreate={async (payload) => {
            await createUser(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.user && (
        <UserDialog
          key={`edit-${dialogState.user.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.user}
          onUpdate={async (payload) => {
            await updateUser({ id: dialogState.user!.id, payload })
            closeDialog()
          }}
        />
      )}

      <CsvImportDialog open={csvOpen} onOpenChange={setCsvOpen} />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        resourceName="User"
        title="Delete user?"
        description="This will permanently remove the user and all associated data. This action cannot be undone."
        confirmText="Delete"
        successMessage="User deleted!"
        onConfirm={() => deleteUser(pendingDeleteId!)}
      />
    </div>
  )
}
