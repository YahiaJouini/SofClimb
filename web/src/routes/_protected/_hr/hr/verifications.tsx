import { verificationFiltersSchema } from "@/schema/filters"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { ShieldCheck } from "lucide-react"
import { useState } from "react"

import { PageHeader } from "@/components/global/PageHeader"
import { VerificationsContent } from "@/components/hr/verifications/VerificationsContent"
import { VerificationReviewDialog } from "@/components/hr/verifications/VerificationReviewDialog"
import { useReviewEnrollment } from "@/hooks/mutations/hr/useTrainingCatalogMutations"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

export const Route = createFileRoute("/_protected/_hr/hr/verifications")({
  validateSearch: (search) => verificationFiltersSchema.parse(search),
  component: HRVerificationsPage,
})

function HRVerificationsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()

  const [reviewState, setReviewState] = useState<{
    enrollment: EnrollmentOut | null
    mode: "approve" | "reject"
  }>({ enrollment: null, mode: "approve" })

  const { mutateAsync: reviewEnrollment } = useReviewEnrollment()

  const updateSearch = (patch: Partial<VerificationFiltersType>) => {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch }) })
  }

  return (
    <div className="min-h-content-area flex w-full flex-col overflow-hidden">
      <PageHeader
        title="Training Verifications"
        description="Review and verify training completion certificates submitted by collaborators."
        icon={ShieldCheck}
      />

      <div className="main-card flex-1">
        <VerificationsContent
          params={search}
          onPageChange={(page) => updateSearch({ page })}
          onApprove={(enrollment) =>
            setReviewState({ enrollment, mode: "approve" })
          }
          onReject={(enrollment) =>
            setReviewState({ enrollment, mode: "reject" })
          }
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
