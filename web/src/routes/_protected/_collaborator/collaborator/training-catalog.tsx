import { catalogBrowseFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Teacher, ClipboardText } from "iconsax-react"
import { useState } from "react"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { CatalogBrowseContent } from "@/components/collaborator/training-catalog/CatalogBrowseContent"
import { MyEnrollmentsContent } from "@/components/collaborator/training-catalog/MyEnrollmentsContent"
import { SubmitCompletionDialog } from "@/components/collaborator/training-catalog/SubmitCompletionDialog"
import { AttachmentsViewerDialog } from "@/components/talent-manager/verifications/AttachmentsViewerDialog"

import {
  useCancelEnrollment,
  useSubmitCompletion,
} from "@/hooks/mutations/collaborator/useTrainingCatalogMutations"
import type { CatalogBrowseFiltersType } from "@/schema/filters"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/training-catalog",
)({
  staticData: { title: "Learning Resources" },
  validateSearch: (search) => catalogBrowseFiltersSchema.parse(search),
  component: CollaboratorTrainingCatalogPage,
})

const ENROLLMENT_STATUS_FILTERS: Array<{
  value: string | null
  label: string
}> = [
  { value: null, label: "All" },
  { value: "ENROLLED", label: "Enrolled" },
  { value: "PENDING_VERIFICATION", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
]

function CollaboratorTrainingCatalogPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [submitTarget, setSubmitTarget] = useState<{
    enrollment: MyEnrollment
    mode: "submit" | "resubmit"
  } | null>(null)
  const [cancelTarget, setCancelTarget] = useState<MyEnrollment | null>(null)
  const [attachmentsView, setAttachmentsView] = useState<MyEnrollment | null>(null)

  const { mutateAsync: submitCompletion } = useSubmitCompletion()
  const { mutateAsync: cancelEnrollment } = useCancelEnrollment()

  const { openNow } = search

  const updateSearch = (patch: Record<string, unknown>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  const handleTabChange = (tab: CatalogBrowseFiltersType["tab"]) => {
    updateSearch({ tab, page: 1 })
  }

  return (
    <div className="flex w-full flex-col overflow-hidden">
      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedId={search.categoryId}
            onSelect={(cat) =>
              updateSearch({
                categoryId: cat !== null ? cat.id : null,
                page: 1,
              })
            }
            disabled={search.tab === "enrollments"}
          />
        }
        topbar={
          <div className="flex w-full items-center gap-2">
            <Button
              variant={search.tab === "browse" ? "default" : "ghost"}
              onClick={() => handleTabChange("browse")}
              className="gap-2"
            >
              <Teacher size="16" variant="Outline" color="currentColor" />
              Browse Catalog
            </Button>
            <Button
              variant={search.tab === "enrollments" ? "default" : "ghost"}
              onClick={() => handleTabChange("enrollments")}
              className="gap-2"
            >
              <ClipboardText size="16" variant="Outline" color="currentColor" />
              My Enrollments
            </Button>
          </div>
        }
      >
        <div className="flex h-full flex-1 flex-col">
          {search.tab === "enrollments" ? (
            <MyEnrollmentsContent
              page={search.page}
              size={search.size}
              status={search.status}
              search={search.search}
              onPageChange={(page) => updateSearch({ page })}
              onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
              onSearchChange={(value) =>
                updateSearch({ search: value, page: 1 })
              }
              onSubmit={(enrollment) =>
                setSubmitTarget({ enrollment, mode: "submit" })
              }
              onCancel={(enrollment) => setCancelTarget(enrollment)}
              onResubmit={(enrollment) =>
                setSubmitTarget({ enrollment, mode: "resubmit" })
              }
              onViewAttachments={(enrollment) => setAttachmentsView(enrollment)}
              toolbarSlot={
                <div className="flex w-40">
                  <Select
                    value={search.status ?? "ALL"}
                    onValueChange={(val) =>
                      updateSearch({
                        status: val === "ALL" ? null : val,
                        page: 1,
                      })
                    }
                  >
                    <SelectTrigger className="bg-background w-full" size="sm">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      {ENROLLMENT_STATUS_FILTERS.map((f) => (
                        <SelectItem
                          key={f.value ?? "ALL"}
                          value={f.value ?? "ALL"}
                        >
                          {f.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              }
            />
          ) : search.categoryId ? (
            <CatalogBrowseContent
              page={search.page}
              size={search.size}
              categoryId={search.categoryId}
              search={search.search}
              trainingType={search.training_type}
              openNow={openNow}
              onPageChange={(page) => updateSearch({ page })}
              onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
              onSearchChange={(value) =>
                updateSearch({ search: value, page: 1 })
              }
              onTrainingTypeChange={(value) =>
                updateSearch({ training_type: value, page: 1 })
              }
              onOpenNowChange={(value) =>
                updateSearch({ openNow: value ? "true" : "false", page: 1 })
              }
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="bg-secondary/60 border-border text-muted-foreground/60 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-sm">
                <Teacher size="32" variant="Outline" color="currentColor" />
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

      {/* Submit / Re-submit Completion Dialog */}
      {submitTarget && (
        <SubmitCompletionDialog
          key={`${submitTarget.mode}-${submitTarget.enrollment.id}`}
          open
          onOpenChange={(open) => !open && setSubmitTarget(null)}
          enrollment={submitTarget.enrollment}
          mode={submitTarget.mode}
          onSubmit={async (enrollmentId, attachments) => {
            await submitCompletion({
              enrollmentId,
              payload: { attachments },
            })
          }}
        />
      )}

      {/* Cancel Enrollment Confirm */}
      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        resourceName="Enrollment"
        title="Unenroll from training?"
        description="This will permanently remove this enrollment record. If a certificate was submitted, it will be discarded. You can re-enroll later."
        confirmText="Unenroll"
        successMessage="Enrollment removed!"
        onConfirm={() => cancelEnrollment(cancelTarget!.id)}
      />

      {/* View Attachments */}
      {attachmentsView && (
        <AttachmentsViewerDialog
          key={`attachments-${attachmentsView.id}`}
          open
          onOpenChange={(open) => !open && setAttachmentsView(null)}
          attachments={attachmentsView.attachments}
          title={attachmentsView.training.title}
        />
      )}
    </div>
  )
}
