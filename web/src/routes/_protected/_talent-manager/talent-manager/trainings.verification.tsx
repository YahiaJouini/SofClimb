import { verificationFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { ShieldTick } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { VerificationsContent } from "@/components/talent-manager/verifications/VerificationsContent"
import { VerificationReviewDialog } from "@/components/talent-manager/verifications/VerificationReviewDialog"
import { AttachmentsViewerDialog } from "@/components/talent-manager/verifications/AttachmentsViewerDialog"
import { useReviewEnrollment } from "@/hooks/mutations/talent-manager/useTrainingCatalogMutations"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/talent-manager/training-catalog"

export const Route = createFileRoute(
  "/_protected/_talent-manager/talent-manager/trainings/verification",
)({
  staticData: { title: "Verify Trainings" },
  validateSearch: (search) => verificationFiltersSchema.parse(search),
  component: HRVerificationsPage,
})

const STATUS_FILTERS: Array<{ value: string | null; label: string }> = [
  { value: null, label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "ENROLLED", label: "Enrolled" },
]

function HRVerificationsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [reviewState, setReviewState] = useState<{
    enrollment: EnrollmentOut | null
    mode: "approve" | "reject"
  }>({ enrollment: null, mode: "approve" })
  const [attachmentsView, setAttachmentsView] = useState<EnrollmentOut | null>(null)

  const { mutateAsync: reviewEnrollment, isPending: isReviewing } =
    useReviewEnrollment()

  const updateSearch = (patch: Partial<VerificationFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  const statusFilterSlot = (
    <div className="flex w-40">
      <Select
        value={search.status ?? "PENDING"}
        onValueChange={(val) =>
          updateSearch({ status: val === "PENDING" ? null : val, page: 1 })
        }
      >
        <SelectTrigger className="w-full bg-background" size="sm">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_FILTERS.map((f) => (
            <SelectItem key={f.value ?? "PENDING"} value={f.value ?? "PENDING"}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Verify Completions"
        description="Review and verify training completion certificates submitted by collaborators."
        icon={ShieldTick}
      />

        <VerificationsContent
          params={search}
          onPageChange={(page) => updateSearch({ page })}
          onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
          onSearchChange={(value) => updateSearch({ search: value, page: 1 })}
          onApprove={(enrollment) =>
            setReviewState({ enrollment, mode: "approve" })
          }
          onReject={(enrollment) =>
            setReviewState({ enrollment, mode: "reject" })
          }
          onViewAttachments={(enrollment) => setAttachmentsView(enrollment)}
          isReviewing={isReviewing}
          toolbarSlot={statusFilterSlot}
        />

      {reviewState.enrollment && (
        <VerificationReviewDialog
          key={`${reviewState.mode}-${reviewState.enrollment.id}`}
          open
          onOpenChange={(open) =>
            !open && setReviewState({ enrollment: null, mode: "approve" })
          }
          enrollment={reviewState.enrollment}
          mode={reviewState.mode}
          onSubmit={async (enrollmentId, payload) => {
            await reviewEnrollment({ enrollmentId, payload })
          }}
        />
      )}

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
