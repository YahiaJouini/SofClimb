import { useMemo, useState } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { MediaViewer } from "@/components/global/MediaViewer"
import { getVerificationColumns } from "./columns"

import { usePendingVerifications } from "@/hooks/query/hr/useTrainingCatalog"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

type Props = {
  params: VerificationFiltersType
  onPageChange: (page: number) => void
  onApprove: (enrollment: EnrollmentOut) => void
  onReject: (enrollment: EnrollmentOut) => void
  isReviewing?: boolean
}

export function VerificationsContent({
  params,
  onPageChange,
  onApprove,
  onReject,
  isReviewing: _isReviewing,
}: Props) {
  const { data, isLoading, isError } = usePendingVerifications({
    page: params.page,
    size: params.size,
    status: params.status,
  })

  const [viewingCertUrl, setViewingCertUrl] = useState<string | null>(null)

  const columns = useMemo(
    () =>
      getVerificationColumns(onApprove, onReject, (url) =>
        setViewingCertUrl(url),
      ),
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
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load verifications.
        </span>
      </div>
    )

  if (!data?.items || data.items.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
          <ArchiveBook
            size="28"
            variant="Outline"
            className="text-muted-foreground"
          />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No verifications to review
          </p>
          <p className="text-muted-foreground mt-0.5 max-w-60 text-xs">
            All training submissions matching this filter have been processed.
          </p>
        </div>
      </div>
    )

  return (
    <>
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

      {viewingCertUrl && (
        <MediaViewer
          open
          onOpenChange={(open) => !open && setViewingCertUrl(null)}
          url={viewingCertUrl}
          title="Submitted Certificate"
        />
      )}
    </>
  )
}
