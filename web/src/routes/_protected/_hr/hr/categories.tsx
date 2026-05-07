import { useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Grid2X2, Plus } from "lucide-react"

import { PageHeader } from "@/components/global/PageHeader"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useCategoryMutations } from "@/hooks/mutations/hr/useCategoryMutations"
import { filtersSchema } from "@/schema/filters"

import { CategoriesContent } from "@/components/hr/categories/CategoriesContent"
import { CategoryDialog } from "@/components/hr/categories/CategoryDialog"
import type { HRCategory } from "@/types/hr/category"

export const Route = createFileRoute("/_protected/_hr/hr/categories")({
  staticData: { title: "Categories" },
  validateSearch: (search) => filtersSchema.parse(search),
  component: CategoriesPage,
})

function CategoriesPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    category?: HRCategory
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<
    HRCategory["id"] | null
  >(null)

  const { create, update, remove } = useCategoryMutations()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<typeof search>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col">
      <PageHeader
        title="Categories Management"
        description="Organize skills and roles into logical taxonomic groups."
        icon={Grid2X2}
        actions={
          <Button
            onClick={() => setDialogState({ mode: "create" })}
            className="shadow-sm transition-all hover:shadow-md"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        }
      />

          <CategoriesContent
            params={search}
            onPageChange={(page) => updateSearch({ page })}
            onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
            onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
            onEdit={(category) => setDialogState({ mode: "edit", category })}
            onDelete={(id) => setPendingDeleteId(id)}
          />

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
        resourceName="Category"
        title="Delete category?"
        description="This will permanently remove the category. This action cannot be undone."
        confirmText="Delete"
        successMessage="Category deleted"
        onConfirm={() => remove.mutateAsync(pendingDeleteId!)}
      />
    </div>
  )
}
