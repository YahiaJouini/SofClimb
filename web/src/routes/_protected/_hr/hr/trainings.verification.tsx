import { verificationFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { ShieldTick } from "iconsax-react"

import { PageHeader } from "@/components/global/PageHeader"
import { VerificationsContent } from "@/components/hr/verifications/VerificationsContent"
import { VerificationReviewDialog } from "@/components/hr/verifications/VerificationReviewDialog"
import { useReviewEnrollment } from "@/hooks/mutations/hr/useTrainingCatalogMutations"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

export const Route = createFileRoute(
  "/_protected/_hr/hr/trainings/verification",
)({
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

  const { mutateAsync: reviewEnrollment, isPending: isReviewing } =
    useReviewEnrollment()

  const updateSearch = (patch: Partial<VerificationFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Verify Completions"
        description="Review and verify training completion certificates submitted by collaborators."
        icon={ShieldTick}
      />

      <div className="main-card flex flex-1 flex-col gap-4">
        {/* ── Status filter bar ──────────────────────────── */}
        <div className="flex items-center gap-2">
          {STATUS_FILTERS.map((f) => {
            const isActive =
              f.value === null
                ? !search.status || search.status === null
                : search.status === f.value
            return (
              <button
                key={f.value ?? "pending"}
                type="button"
                onClick={() => updateSearch({ status: f.value, page: 1 })}
                className={`inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-primary/20 bg-primary/10 text-primary"
                    : "border-border bg-secondary text-muted-foreground hover:bg-muted"
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        <VerificationsContent
          params={search}
          onPageChange={(page) => updateSearch({ page })}
          onApprove={(enrollment) =>
            setReviewState({ enrollment, mode: "approve" })
          }
          onReject={(enrollment) =>
            setReviewState({ enrollment, mode: "reject" })
          }
          isReviewing={isReviewing}
        />
      </div>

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
    </div>
  )
}
