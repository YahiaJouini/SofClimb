import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { getVerificationColumns } from "./columns"

import { usePendingVerifications } from "@/hooks/query/hr/useTrainingCatalog"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

type Props = {
  params: VerificationFiltersType
  onPageChange: (page: number) => void
  onApprove: (enrollment: EnrollmentOut) => void
  onReject: (enrollment: EnrollmentOut) => void
}

export function VerificationsContent({
  params,
  onPageChange,
  onApprove,
  onReject,
}: Props) {
  const { data, isLoading, isError } = usePendingVerifications({
    page: params.page,
    size: params.size,
    status: params.status,
  })

  const columns = useMemo(
    () => getVerificationColumns(onApprove, onReject),
    [onApprove, onReject],
  )

  if (isLoading)
    return (
      <div className="flex-1 overflow-hidden">
        <DataTableLoader rowCount={params.size} />
      </div>
    )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">
          Failed to load verifications.
        </span>
      </div>
    )

  if (!data?.items || data.items.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
          <Inbox className="text-muted-foreground h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No pending verifications
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            All training submissions have been reviewed.
          </p>
        </div>
      </div>
    )

  return (
    <div className="flex-1 overflow-hidden">
      <DataTable
        columns={columns}
        data={data.items}
        total={data.total}
        page={data.page}
        pageSize={data.size}
        pages={data.pages}
        onPageChange={onPageChange}
        enableRowSelection={false}
      />
    </div>
  )
}
