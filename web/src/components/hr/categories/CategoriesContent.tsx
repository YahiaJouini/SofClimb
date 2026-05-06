import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { TableSearchInput } from "@/components/global/TableSearchInput"
import { getColumns } from "./columns"

import { useHRCategories } from "@/hooks/query/hr/useCategories"
import type { HRCategory } from "@/types/hr/category"
import type { FiltersType } from "@/schema/filters"

type Props = {
  params: FiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onEdit: (category: HRCategory) => void
  onDelete: (id: HRCategory["id"]) => void
}

export function CategoriesContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onEdit,
  onDelete,
}: Props) {
  const { data, isLoading, isError } = useHRCategories(params)

  const columns = useMemo(
    () => getColumns(onEdit, onDelete),
    [onEdit, onDelete],
  )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load categories.</span>
      </div>
    )

  return (
    <div className="flex-1 overflow-hidden">
      <DataTable
        columns={columns}
        data={data?.items ?? []}
        total={data?.total ?? 0}
        page={data?.page ?? 1}
        pageSize={data?.size ?? 10}
        pages={data?.pages ?? 0}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        enableRowSelection={true}
        isLoading={isLoading}
        toolbarSlot={
          <TableSearchInput
            value={params.search}
            onSearchChange={onSearchChange}
            placeholder="Search categories..."
          />
        }
        emptyState={
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
              <Inbox className="text-muted-foreground h-6 w-6" />
            </div>
            <div className="text-center">
              <p className="text-foreground text-sm font-semibold">
                No categories yet
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Add the first category.
              </p>
            </div>
          </div>
        }
      />
    </div>
  )
}
