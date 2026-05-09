import { useState, useMemo, useCallback } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Briefcase, Add } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import { PositionDialog } from "@/components/admin/positions/PositionDialog"
import { getColumns } from "@/components/admin/positions/columns"
import { usePositions } from "@/hooks/query/admin/useAdminUsers"
import {
  useCreatePosition,
  useUpdatePosition,
  useDeletePosition,
} from "@/hooks/mutations/admin/useAdminUserMutations"
import type { Position } from "@/types/admin/user"

export const Route = createFileRoute("/_protected/_admin/admin/positions")({
  staticData: { title: "Job Positions" },
  component: PositionsPage,
})

function PositionsPage() {
  const { data: positions, isFetching, isError } = usePositions()

  const [searchTerm, setSearchTerm] = useState<string | null>(null)
  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    position?: Position
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<
    Position["id"] | null
  >(null)

  const { mutateAsync: createPos } = useCreatePosition()
  const { mutateAsync: updatePos } = useUpdatePosition()
  const { mutateAsync: deletePos } = useDeletePosition()

  const closeDialog = () => setDialogState({ mode: null })

  const handleEdit = useCallback(
    (pos: Position) => setDialogState({ mode: "edit", position: pos }),
    [],
  )
  const handleDelete = useCallback(
    (id: Position["id"]) => setPendingDeleteId(id),
    [],
  )

  const columns = useMemo(
    () => getColumns(handleEdit, handleDelete),
    [handleEdit, handleDelete],
  )

  const filtered = useMemo(() => {
    if (!positions) return []
    if (!searchTerm) return positions
    const lower = searchTerm.toLowerCase()
    return positions.filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        (p.description?.toLowerCase().includes(lower) ?? false),
    )
  }, [positions, searchTerm])

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Job Positions"
        description="Manage job positions across the organization. Deleting a position will unassign its users."
        icon={Briefcase}
        actions={
          <Button
            onClick={() => setDialogState({ mode: "create" })}
            className="shadow-sm transition-all hover:shadow-md"
          >
            <Add variant="Outline" color="currentColor" size="18" />
            Add Position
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
              placeholder="Search positions…"
            />
          }
          emptyState={
            isError ? (
              <span className="text-destructive text-sm font-medium">
                Failed to load positions.
              </span>
            ) : undefined
          }
        />
      </div>

      {dialogState.mode === "create" && (
        <PositionDialog
          key="create-pos"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          onCreate={async (payload) => {
            await createPos(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.position && (
        <PositionDialog
          key={`edit-${dialogState.position.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.position}
          onUpdate={async (payload) => {
            await updatePos({ id: dialogState.position!.id, payload })
            closeDialog()
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        resourceName="Position"
        title="Delete position?"
        description="Users currently holding this position will become unassigned. This action cannot be undone."
        confirmText="Delete"
        successMessage="Position deleted!"
        onConfirm={() => deletePos(pendingDeleteId!)}
      />
    </div>
  )
}
