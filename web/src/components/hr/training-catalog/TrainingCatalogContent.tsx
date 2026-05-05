import { useMemo } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { getTrainingCatalogColumns } from "./columns"

import { useTrainingCatalog } from "@/hooks/query/hr/useTrainingCatalog"
import type { TrainingCatalogFiltersType } from "@/schema/filters"
import type { TrainingCatalogItem } from "@/types/hr/training-catalog"

type Props = {
  params: TrainingCatalogFiltersType
  onPageChange: (page: number) => void
  onEdit: (item: TrainingCatalogItem) => void
  onDelete: (id: TrainingCatalogItem["id"]) => void
}

export function TrainingCatalogContent({
  params,
  onPageChange,
  onEdit,
  onDelete,
}: Props) {
  const { size } = params

  const { data, isLoading, isError } = useTrainingCatalog({
    page: params.page,
    size: params.size,
    search: params.search,
    category_id: params.categoryId,
    training_type: params.training_type,
  })

  const columns = useMemo(
    () => getTrainingCatalogColumns(onEdit, onDelete),
    [onEdit, onDelete],
  )

  if (isLoading)
    return (
      <div className="flex-1 overflow-hidden">
        <DataTableLoader rowCount={size} />
      </div>
    )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load training catalog.
        </span>
      </div>
    )

  return (
    <div className="flex-1 overflow-hidden">
      <DataTable
        columns={columns}
        data={data?.items || []}
        total={data?.total || 0}
        page={data?.page || 1}
        pageSize={data?.size || params.size}
        pages={data?.pages || 1}
        onPageChange={onPageChange}
        searchColumn="title"
        searchPlaceholder="Search trainings..."
        enableRowSelection={false}
        emptyState={
          <div className="flex flex-col items-center justify-center py-6 gap-3">
            <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
              <ArchiveBook
                size="28"
                variant="Outline"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <div className="text-center">
              <p className="text-foreground text-sm font-semibold">
                No trainings found
              </p>
              <p className="text-muted-foreground mt-0.5 max-w-60 text-xs mx-auto">
                Try adjusting your search or filters to find what you're looking
                for.
              </p>
            </div>
          </div>
        }
      />
    </div>
  )
}
