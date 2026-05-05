import { useMemo, useState } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { MediaViewer } from "@/components/global/MediaViewer"
import { getEnrollmentColumns } from "./enrollment-columns"

import { useMyEnrollments } from "@/hooks/query/collaborator/useTrainingCatalog"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

type Props = {
  page: number
  size: number
  status: string | null
  onPageChange: (page: number) => void
  onSubmit: (enrollment: MyEnrollment) => void
  onCancel: (enrollment: MyEnrollment) => void
  onResubmit: (enrollment: MyEnrollment) => void
}

export function MyEnrollmentsContent({
  page,
  size,
  status,
  onPageChange,
  onSubmit,
  onCancel,
  onResubmit,
}: Props) {
  const { data, isLoading, isError } = useMyEnrollments({
    page,
    size,
    status,
  })

  const [viewingCertUrl, setViewingCertUrl] = useState<string | null>(null)

  const columns = useMemo(
    () =>
      getEnrollmentColumns(onSubmit, onCancel, onResubmit, (url) =>
        setViewingCertUrl(url),
      ),
    [onSubmit, onCancel, onResubmit],
  )

  if (isLoading) return <DataTableLoader rowCount={size} />

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load enrollments.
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
            No enrollments yet
          </p>
          <p className="text-muted-foreground mt-0.5 max-w-60 text-xs">
            Browse the catalog and enroll in trainings to get started.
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
          title="My Certificate"
        />
      )}
    </>
  )
}
