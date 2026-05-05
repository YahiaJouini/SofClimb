import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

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
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">
          Failed to load training catalog.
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
            No training items yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Create the first training item for this category.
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
        searchColumn="title"
        searchPlaceholder="Search trainings..."
        enableRowSelection={false}
      />
    </div>
  )
}
