import { useMemo } from "react"
import { InfoCircle, ArchiveBook } from "iconsax-react"

import { DataTable } from "@/components/ui/data-table"
import { SearchInput } from "@/components/global/SearchInput"
import { getTrainingCatalogColumns } from "./columns"

import { useTrainingCatalog } from "@/hooks/query/talent-manager/useTrainingCatalog"
import type { TrainingCatalogFiltersType } from "@/schema/filters"
import type { TrainingCatalogItem } from "@/types/talent-manager/training-catalog"

type Props = {
  params: TrainingCatalogFiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onEdit: (item: TrainingCatalogItem) => void
  onDelete: (id: TrainingCatalogItem["id"]) => void
  onViewEnrollments?: (item: TrainingCatalogItem) => void
}

export function TrainingCatalogContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onEdit,
  onDelete,
  onViewEnrollments,
}: Props) {
  const { data, isFetching, isError } = useTrainingCatalog({
    page: params.page,
    size: params.size,
    search: params.search,
    category_id: params.categoryId,
    training_type: params.training_type,
  })

  const columns = useMemo(
    () => getTrainingCatalogColumns(onEdit, onDelete, onViewEnrollments),
    [onEdit, onDelete, onViewEnrollments],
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
        isLoading={isFetching}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        enableRowSelection={false}
        toolbarSlot={
          <SearchInput
            value={params.search}
            onSearchChange={onSearchChange}
            placeholder="Search trainings..."
          />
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
