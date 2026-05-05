import { catalogBrowseFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { GraduationCap, ClipboardList } from "lucide-react"
import { useState } from "react"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"

import { CatalogBrowseContent } from "@/components/collaborator/training-catalog/CatalogBrowseContent"
import { MyEnrollmentsContent } from "@/components/collaborator/training-catalog/MyEnrollmentsContent"
import { SubmitCompletionDialog } from "@/components/collaborator/training-catalog/SubmitCompletionDialog"

import {
  useCancelEnrollment,
  useSubmitCompletion,
} from "@/hooks/mutations/collaborator/useTrainingCatalogMutations"
import type { CatalogBrowseFiltersType } from "@/schema/filters"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/training-catalog",
)({
  validateSearch: (search) => catalogBrowseFiltersSchema.parse(search),
  component: CollaboratorTrainingCatalogPage,
})

function CollaboratorTrainingCatalogPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [submitTarget, setSubmitTarget] = useState<MyEnrollment | null>(null)
  const [cancelTarget, setCancelTarget] = useState<MyEnrollment | null>(null)

  const { mutateAsync: submitCompletion } = useSubmitCompletion()
  const { mutateAsync: cancelEnrollment } = useCancelEnrollment()

  const updateSearch = (patch: Partial<CatalogBrowseFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  const handleTabChange = (tab: CatalogBrowseFiltersType["tab"]) => {
    updateSearch({ tab, page: 1 })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedId={search.categoryId}
            onSelect={(cat) => updateSearch({ categoryId: cat.id, page: 1 })}
            disabled={search.tab === "enrollments"}
          />
        }
        topbar={
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant={search.tab === "browse" ? "default" : "ghost"}
                onClick={() => handleTabChange("browse")}
                className="gap-2"
              >
                <GraduationCap className="h-4 w-4" />
                Browse Catalog
              </Button>
              <Button
                variant={search.tab === "enrollments" ? "default" : "ghost"}
                onClick={() => handleTabChange("enrollments")}
                className="gap-2"
              >
                <ClipboardList className="h-4 w-4" />
                My Enrollments
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex h-full flex-1 flex-col">
          {search.tab === "enrollments" ? (
            <MyEnrollmentsContent
              page={search.page}
              size={search.size}
              status={search.status}
              onPageChange={(page) => updateSearch({ page })}
              onSubmit={(enrollment) => setSubmitTarget(enrollment)}
              onCancel={(enrollment) => setCancelTarget(enrollment)}
            />
          ) : search.categoryId ? (
            <CatalogBrowseContent
              page={search.page}
              size={search.size}
              categoryId={search.categoryId}
              search={search.search}
              trainingType={search.training_type}
              onPageChange={(page) => updateSearch({ page })}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="bg-secondary/60 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-border shadow-sm text-muted-foreground/60">
                <GraduationCap className="h-8 w-8" />
              </div>
              <h3 className="text-foreground text-lg font-semibold tracking-tight">
                Select a Category
              </h3>
              <p className="text-muted-foreground mt-1 max-w-70 text-sm">
                Choose a category from the sidebar to browse available
                trainings.
              </p>
            </div>
          )}
        </div>
      </CategorizedResourceLayout>

      {/* Submit Completion Dialog */}
      {submitTarget && (
        <SubmitCompletionDialog
          key={submitTarget.id}
          open
          onOpenChange={(open) => !open && setSubmitTarget(null)}
          enrollment={submitTarget}
          onSubmit={async (enrollmentId, proofUrl) => {
            await submitCompletion({
              enrollmentId,
              payload: { proof_artifact_url: proofUrl },
            })
          }}
        />
      )}

      {/* Cancel Enrollment Confirm */}
      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        resourceName="Enrollment"
        title="Cancel enrollment?"
        description="This will remove your enrollment from this training. You can re-enroll later."
        confirmText="Cancel Enrollment"
        successMessage="Enrollment cancelled!"
        onConfirm={() => cancelEnrollment(cancelTarget!.id)}
      />
    </div>
  )
}
