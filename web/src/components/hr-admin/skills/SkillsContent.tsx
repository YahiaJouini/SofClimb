import { toast } from "sonner"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { SkillDialog } from "./SkillDialog"
import { columns } from "./columns"

import { useSkills } from "@/hooks/query/useSkill"
import {
  useCreateSkill,
  useUpdateSkill,
  useDeleteSkill,
} from "@/hooks/query/hr-admin/useSkills"

import { useSkillsPageStore } from "@/store/useSkillsPageStore"
import { useAuthStore } from "@/store/auth"
import type { SkillsFiltersType } from "@/schema/filters"

import { DataTableLoader } from "@/components/global/DataTableLoader"

type Props = {
  params: SkillsFiltersType
  onPageChange: (page: number) => void
}

export function SkillsContent({ params, onPageChange }: Props) {
  const { category_slug, page, size } = params

  const user = useAuthStore((s) => s.user)
  const dialog = useSkillsPageStore((s) => s.dialog)
  const closeDialog = useSkillsPageStore((s) => s.closeDialog)
  const pendingDeleteId = useSkillsPageStore((s) => s.pendingDeleteId)
  const clearDelete = useSkillsPageStore((s) => s.clearDelete)
  const activeCategoryId = useSkillsPageStore((s) => s.activeCategoryId)

  const { data, isLoading, isError } = useSkills({
    category_slug,
    page,
    size,
  })

  const { mutateAsync: createSkill } = useCreateSkill()
  const { mutateAsync: updateSkill } = useUpdateSkill()
  const { mutateAsync: deleteSkill } = useDeleteSkill()

  if (isLoading) {
    return (
      <div className="flex-1 overflow-hidden">
        <DataTableLoader columnCount={7} rowCount={10} searchable={true} />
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

  const isAdmin = user?.system_role === "ADMIN"

  return (
    <>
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

      {/* Create Dialog */}
      {dialog.mode === "create" && activeCategoryId !== null && (
        <SkillDialog
          key="create-modal"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          activeCategoryId={activeCategoryId}
          onCreate={async (data) => {
            await createSkill(data)
            closeDialog()
          }}
        />
      )}

      {/* Edit Dialog */}
      {dialog.mode === "edit" && (
        <SkillDialog
          key={`edit-${dialog.skill.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialog.skill}
          onUpdate={async (payload) => {
            await updateSkill({ id: dialog.skill.id, payload })
            closeDialog()
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && clearDelete()}
        title="Delete skill?"
        description="This will permanently remove the skill from this category. This action cannot be undone."
        confirmText="Delete"
        onConfirm={async () => {
          if (pendingDeleteId !== null) {
            const toastId = toast.loading("Deleting skill...")
            try {
              await deleteSkill(pendingDeleteId)
              toast.success("Skill deleted!", { id: toastId })
              clearDelete()
            } catch (err: any) {
              toast.error(
                err?.response?.data?.message ?? "Failed to delete skill.",
                { id: toastId },
              )
            }
          }
        }}
      />
    </>
  )
}
