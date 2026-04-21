import { useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CategoriesContent } from "@/components/admin/categories/CategoriesContent"
import { CategoryDialog } from "@/components/admin/categories/CategoryDialog"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useCategoryMutations } from "@/hooks/mutations/admin/useCategoryMutations"
import { adminCategoryFiltersSchema } from "@/schema/filters"

import type { AdminCategoryOut } from "@/types/admin/category"

export const Route = createFileRoute("/_protected/_admin/admin/categories")({
  validateSearch: (search) => adminCategoryFiltersSchema.parse(search),
  component: CategoriesPage,
})

function CategoriesPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [dialogState, setDialogState] = useState<{ mode: "create" | "edit" | null; category?: AdminCategoryOut }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<AdminCategoryOut["id"] | null>(null)

  const { create, update, remove } = useCategoryMutations()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<typeof search>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <>
      <div className="h-content-area border-border bg-card flex w-full overflow-hidden rounded-xl border shadow-sm">
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="border-border flex h-14 shrink-0 items-center border-b px-5">
            <span className="flex-1 text-sm font-semibold tracking-tight text-foreground">
              Categories Management
            </span>
            <Button
              onClick={() => setDialogState({ mode: "create" })} 
              className="shadow-sm transition-all hover:shadow-md"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
          </div>

          <CategoriesContent
            params={search}
            onPageChange={(page) => updateSearch({ page })}
            onEdit={(category) => setDialogState({ mode: "edit", category })}
            onDelete={(id) => setPendingDeleteId(id)}
          />
        </div>
      </div>

      {dialogState.mode === "create" && (
        <CategoryDialog
          key="create-modal"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          onCreate={async (payload) => {
            await create.mutateAsync(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.category && (
        <CategoryDialog
          key={`edit-${dialogState.category.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.category}
          onUpdate={async (payload) => {
            await update.mutateAsync({ id: dialogState.category!.id, payload })
            closeDialog()
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        title="Delete category?"
        description="This will permanently remove the category. This action cannot be undone."
        confirmText="Delete"
        onConfirm={async () => {
          if (!pendingDeleteId) return
          try {
            await remove.mutateAsync(pendingDeleteId)
            setPendingDeleteId(null)
          } catch (err: any) {
            // Error handled by mutation hook
          }
        }}
      />
    </>
  )
}
