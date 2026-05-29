import { useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Category2, AddCircle } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useCategoryMutations } from "@/hooks/mutations/talent-manager/useCategoryMutations"
import { filtersSchema } from "@/schema/filters"

import { CategoriesContent } from "@/components/talent-manager/categories/CategoriesContent"
import { CategoryDialog } from "@/components/talent-manager/categories/CategoryDialog"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/categories")({
  staticData: { title: "Categories" },
  validateSearch: (search) => filtersSchema.parse(search),
  component: CategoriesPage,
})

// ─── Types ──────────────────────────────────────────────────────────

type ParentContext = { id: number; name: string } | null

type DialogState = {
  mode: "create" | "edit" | null
  editTarget?: {
    id: number
    name: string
    slug: string
    parent_id: number | null
  }
  parentContext?: ParentContext
}

// ─── Page ───────────────────────────────────────────────────────────

function CategoriesPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [dialogState, setDialogState] = useState<DialogState>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)

  const { create, update, remove } = useCategoryMutations()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<typeof search>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col">
      <PageHeader
        title="Categories Management"
        description="Organize skills into logical taxonomy groups with parent and subcategories."
        icon={Category2}
        actions={
          <Button
            onClick={() =>
              setDialogState({ mode: "create", parentContext: null })
            }
            className="shadow-sm transition-all hover:shadow-md"
          >
            <AddCircle
              size="18"
              variant="Bulk"
              color="currentColor"
              className="mr-2"
            />
            Add Category
          </Button>
        }
      />

      <CategoriesContent
        params={search}
        onPageChange={(page) => updateSearch({ page })}
        onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
        onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
        onEdit={(category) =>
          setDialogState({
            mode: "edit",
            editTarget: category,
          })
        }
        onDelete={(id) => setPendingDeleteId(id)}
        onAddSubcategory={(parent) =>
          setDialogState({
            mode: "create",
            parentContext: parent,
          })
        }
      />

      {/* ── Create Dialog ──────────────────────────────────────── */}
      {dialogState.mode === "create" && (
        <CategoryDialog
          key={`create-${dialogState.parentContext?.id ?? "root"}`}
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          parentContext={dialogState.parentContext ?? null}
          onCreate={async (payload) => {
            await create.mutateAsync(payload)
            closeDialog()
          }}
        />
      )}

      {/* ── Edit Dialog ────────────────────────────────────────── */}
      {dialogState.mode === "edit" && dialogState.editTarget && (
        <CategoryDialog
          key={`edit-${dialogState.editTarget.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.editTarget}
          parentContext={
            dialogState.editTarget.parent_id
              ? { id: dialogState.editTarget.parent_id, name: "" }
              : null
          }
          onUpdate={async (payload) => {
            await update.mutateAsync({
              id: dialogState.editTarget!.id,
              payload,
            })
            closeDialog()
          }}
        />
      )}

      {/* ── Delete Confirmation ────────────────────────────────── */}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        resourceName="Category"
        title="Delete category?"
        description="This will permanently remove the category. If it contains subcategories, you must remove them first."
        confirmText="Delete"
        successMessage="Category deleted"
        onConfirm={() => remove.mutateAsync(pendingDeleteId!)}
      />
    </div>
  )
}
