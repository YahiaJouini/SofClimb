import { useMemo } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import { getVerificationColumns } from "./columns"

import { usePendingVerifications } from "@/hooks/query/talent-manager/useTrainingCatalog"
import type { VerificationFiltersType } from "@/schema/filters"
import type { EnrollmentOut } from "@/types/talent-manager/training-catalog"

type Props = {
  params: VerificationFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onApprove: (enrollment: EnrollmentOut) => void
  onReject: (enrollment: EnrollmentOut) => void
  onViewAttachments?: (enrollment: EnrollmentOut) => void
  isReviewing?: boolean
  toolbarSlot?: React.ReactNode
}

export function VerificationsContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onApprove,
  onReject,
  isReviewing: _isReviewing,
  onViewAttachments,
  toolbarSlot,
}: Props) {
  const { data, isFetching, isError } = usePendingVerifications({
    page: params.page,
    size: params.size,
    status: params.status,
    search: params.search,
  })

  const columns = useMemo(
    () => getVerificationColumns(onApprove, onReject, onViewAttachments),
    [onApprove, onReject, onViewAttachments],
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

  return (
    <>
      <div>
        <DataTable
          columns={columns}
          data={data?.items || []}
          total={data?.total || 0}
          page={data?.page || 1}
          pageSize={data?.size || params.size}
          pages={data?.pages || 1}
          isLoading={isFetching}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          enableRowSelection={false}
          toolbarSlot={
            <div className="flex w-full items-center justify-between gap-3">
              <SearchInput
                value={params.search}
                onSearchChange={onSearchChange}
                placeholder="Search collaborator or training..."
                className="relative w-full max-w-md"
              />
              {toolbarSlot}
            </div>
          }
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
                <ArchiveBook
                  size="28"
                  variant="Outline" color="currentColor"
                  className="text-muted-foreground"
                />
              </div>
              <div className="text-center">
                <p className="text-foreground text-sm font-semibold">
                  No verifications to review
                </p>
                <p className="text-muted-foreground mt-0.5 max-w-60 text-xs mx-auto">
                  All training submissions matching this filter have been processed.
                </p>
              </div>
            </div>
          }
        />
      </div>

    </>
  )
}
