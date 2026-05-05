import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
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
}

export function MyEnrollmentsContent({
  page,
  size,
  status,
  onPageChange,
  onSubmit,
  onCancel,
}: Props) {
  const { data, isLoading, isError } = useMyEnrollments({
    page,
    size,
    status,
  })

  const columns = useMemo(
    () => getEnrollmentColumns(onSubmit, onCancel),
    [onSubmit, onCancel],
  )

  if (isLoading) return <DataTableLoader rowCount={size} />

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">
          Failed to load enrollments.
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
            No enrollments yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Browse the catalog and enroll in trainings to get started.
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
