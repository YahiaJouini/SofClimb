import { useMemo } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import { getEnrollmentColumns } from "./enrollment-columns"

import { useMyEnrollments } from "@/hooks/query/collaborator/useTrainingCatalog"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

type Props = {
  page: number
  size: number
  status: string | null
  search: string | null
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onSubmit: (enrollment: MyEnrollment) => void
  onCancel: (enrollment: MyEnrollment) => void
  onResubmit: (enrollment: MyEnrollment) => void
  onViewAttachments?: (enrollment: MyEnrollment) => void
  toolbarSlot?: React.ReactNode
}

export function MyEnrollmentsContent({
  page,
  size,
  status,
  search,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onSubmit,
  onCancel,
  onResubmit,
  onViewAttachments,
  toolbarSlot,
}: Props) {
  const { data, isFetching, isError } = useMyEnrollments({
    page,
    size,
    status,
    search,
  })

  const columns = useMemo(
    () => getEnrollmentColumns(onSubmit, onCancel, onResubmit, onViewAttachments),
    [onSubmit, onCancel, onResubmit, onViewAttachments],
  )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load enrollments.
        </span>
      </div>
    )

  return (
    <>
      <div className="flex-1 overflow-hidden">
        <DataTable
          columns={columns}
          data={data?.items || []}
          total={data?.total || 0}
          page={data?.page || 1}
          pageSize={data?.size || size}
          pages={data?.pages || 1}
          isLoading={isFetching}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          enableRowSelection={false}
          toolbarSlot={
            <div className="flex w-full items-center justify-between gap-3">
              <SearchInput
                value={search}
                onSearchChange={onSearchChange}
                placeholder="Search enrolled trainings..."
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
                  No enrollments yet
                </p>
                <p className="text-muted-foreground mt-0.5 max-w-60 text-xs mx-auto">
                  Browse the catalog and enroll in trainings to get started.
                </p>
              </div>
            </div>
          }
        />
      </div>

    </>
  )
}
