import { useMemo } from "react"
import { Teacher, UserOctagon } from "iconsax-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { BaseDialog } from "@/components/global/BaseDialog"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import { tmEnrollmentKeys, getTrainingEnrollments } from "@/api/talent-manager/training-catalog"
import type { EnrollmentOut } from "@/types/talent-manager/training-catalog"
import type { UUID } from "@/types/global"
import type { ColumnDef } from "@tanstack/react-table"

type Props = {
  catalogId: UUID | null
  catalogTitle: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EnrolledCollaboratorsDialog({
  catalogId,
  catalogTitle,
  open,
  onOpenChange,
}: Props) {
  const { data, isFetching } = useQuery({
    queryKey: tmEnrollmentKeys.list(catalogId!, { page: 1, size: 50 }),
    queryFn: () => getTrainingEnrollments(catalogId!, { page: 1, size: 50 }),
    enabled: open && !!catalogId,
    placeholderData: keepPreviousData,
  })

  const columns = useMemo<ColumnDef<EnrollmentOut>[]>(
    () => [
      {
        id: "collaborator",
        header: () => (
          <div className="flex items-center gap-1.5">
            <UserOctagon size="14" variant="Outline" color="currentColor" />
            <span>Collaborator</span>
          </div>
        ),
        cell: ({ row }) => {
          const c = row.original.collaborator
          const name = [c.first_name, c.last_name].filter(Boolean).join(" ")
          return (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 shrink-0">
                <UserAvatar
                  imageUrl={c.image_url}
                  firstName={c.first_name}
                  lastName={c.last_name}
                />
              </div>
              <span className="text-foreground text-sm font-medium">
                {name || "Unknown"}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={ENROLLMENT_STATUS_VARIANT[row.original.status]}
            className="text-xs"
          >
            {ENROLLMENT_STATUS_LABELS[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "enrolled_at",
        header: "Enrolled",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm tabular-nums">
            {formatDate(row.original.enrolled_at)}
          </span>
        ),
      },
      {
        accessorKey: "completed_at",
        header: "Completed",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm tabular-nums">
            {row.original.completed_at
              ? formatDate(row.original.completed_at)
              : "—"}
          </span>
        ),
      },
    ],
    [],
  )

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Enrolled Collaborators"
      description={`Collaborators enrolled in "${catalogTitle}"`}
      className="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        {/* Stats bar */}
        <div className="bg-muted/50 flex items-center gap-3 rounded-lg border border-border px-4 py-2.5">
          <Teacher size="18" variant="Outline" color="currentColor" className="text-primary" />
          <span className="text-foreground text-sm font-medium">
            Total enrolled: {data?.total ?? 0}
          </span>
        </div>

        <DataTable
          columns={columns}
          data={data?.items ?? []}
          total={data?.total ?? 0}
          page={1}
          pageSize={data?.size ?? 50}
          pages={data?.pages ?? 1}
          isLoading={isFetching}
          enableRowSelection={false}
          onPageChange={() => {}}
        />
      </div>
    </BaseDialog>
  )
}
