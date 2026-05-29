import { trainingCatalogFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Add, Teacher } from "iconsax-react"
import { useState } from "react"


import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { PageHeader } from "@/components/global/PageHeader"
import { Button } from "@/components/ui/button"

import { TrainingCatalogContent } from "@/components/talent-manager/training-catalog/TrainingCatalogContent"
import { TrainingCatalogDialog } from "@/components/talent-manager/training-catalog/TrainingCatalogDialog"
import { EnrolledCollaboratorsDialog } from "@/components/talent-manager/training-catalog/EnrolledCollaboratorsDialog"
import {
    useCreateTrainingCatalog,
    useDeleteTrainingCatalog,
    useUpdateTrainingCatalog,
} from "@/hooks/mutations/talent-manager/useTrainingCatalogMutations"
import type { TrainingCatalogFiltersType } from "@/schema/filters"
import type { CategoryNamelId } from "@/types/category"
import type { TrainingCatalogItem } from "@/types/talent-manager/training-catalog"

export const Route = createFileRoute("/_protected/_talent-manager/talent-manager/training-catalog")({
  staticData: { title: "Training Catalog" },
  validateSearch: (search) => trainingCatalogFiltersSchema.parse(search),
  component: HRTrainingCatalogPage,
})

function HRTrainingCatalogPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [activeCategory, setActiveCategory] = useState<CategoryNamelId>({id:search.categoryId ?? null,name:null})

  const [dialogState, setDialogState] = useState<{
    mode: "create" | "edit" | null
    item?: TrainingCatalogItem
  }>({ mode: null })
  const [pendingDeleteId, setPendingDeleteId] = useState<
    TrainingCatalogItem["id"] | null
  >(null)
  const [enrollmentsView, setEnrollmentsView] = useState<{
    catalogId: TrainingCatalogItem["id"]
    catalogTitle: string
  } | null>(null)

  const { mutateAsync: createCatalog } = useCreateTrainingCatalog()
  const { mutateAsync: updateCatalog } = useUpdateTrainingCatalog()
  const { mutateAsync: deleteCatalog } = useDeleteTrainingCatalog()

  const closeDialog = () => setDialogState({ mode: null })

  const updateSearch = (patch: Partial<TrainingCatalogFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Training Catalog"
        description="Manage the catalog of available trainings and their skill mappings."
        icon={Teacher}
        actions={
          <Button
            disabled={!search.categoryId || !activeCategory.id}
            onClick={() => setDialogState({ mode: "create" })}
            className="shadow-sm transition-all hover:shadow-md"
          >
            <Add
              size="16"
              variant="Outline"
              color="currentColor"
              className="mr-2"
            />
            Add Training
          </Button>
        }
      />

      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedId={search.categoryId}
            fireOnSelectOnMount
            onSelect={(cat) => {
              const newId = cat ? cat.id : null

              setActiveCategory({
                id:newId,
                name:cat ? cat.name : null
              })
              updateSearch({ categoryId: newId, page: 1 })
            }}
          />
        }
        topbar={
          <span className="text-foreground text-sm font-semibold tracking-tight">
            Trainings in Category
          </span>
        }
      >
        {search.categoryId ? (
          <TrainingCatalogContent
            params={search}
            onPageChange={(page) => updateSearch({ page })}
            onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
            onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
            onEdit={(item) => setDialogState({ mode: "edit", item })}
            onDelete={(id) => setPendingDeleteId(id)}
            onViewEnrollments={(item) =>
              setEnrollmentsView({
                catalogId: item.id,
                catalogTitle: item.title,
              })
            }
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
              <Teacher
                size="32"
                variant="Outline"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <h3 className="text-foreground text-lg font-semibold tracking-tight">
              No Category Selected
            </h3>
            <p className="text-muted-foreground mt-1 max-w-70 text-sm">
              Choose a category from the sidebar to view or manage its
              associated trainings.
            </p>
          </div>
        )}
      </CategorizedResourceLayout>

      {dialogState.mode === "create" && activeCategory.id && activeCategory.name && (
        <TrainingCatalogDialog
          key="create-training"
          mode="create"
          open
          onOpenChange={(open) => !open && closeDialog()}
          activeCategory={activeCategory}
          onCreate={async (payload) => {
            await createCatalog(payload)
            closeDialog()
          }}
        />
      )}

      {dialogState.mode === "edit" && dialogState.item && (
        <TrainingCatalogDialog
          key={`edit-${dialogState.item.id}`}
          mode="update"
          open
          onOpenChange={(open) => !open && closeDialog()}
          defaultValues={dialogState.item}
          onUpdate={async (payload) => {
            await updateCatalog({ id: dialogState.item!.id, payload })
            closeDialog()
          }}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        resourceName="Training"
        title="Delete training?"
        description="This will permanently remove the training and all associated enrollments. This action cannot be undone."
        confirmText="Delete"
        successMessage="Training deleted!"
        onConfirm={() => deleteCatalog(pendingDeleteId!)}
      />

      {enrollmentsView && (
        <EnrolledCollaboratorsDialog
          key={enrollmentsView.catalogId}
          catalogId={enrollmentsView.catalogId}
          catalogTitle={enrollmentsView.catalogTitle}
          open
          onOpenChange={(open) => !open && setEnrollmentsView(null)}
        />
      )}
    </div>
  )
}
