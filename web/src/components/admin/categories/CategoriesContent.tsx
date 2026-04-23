import { useMemo } from "react"
import { AlertCircle, Inbox } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { getColumns } from "./columns"

import { useAdminCategories } from "@/hooks/query/admin/useAdminCategory"
import type { AdminCategory } from "@/types/admin/category"
import type { FiltersType } from "@/schema/filters"

type Props = {
  params: FiltersType
  onPageChange: (page: number) => void
  onEdit: (category: AdminCategory) => void
  onDelete: (id: AdminCategory["id"]) => void
}

export function CategoriesContent({ params, onPageChange, onEdit, onDelete }: Props) {
  const { data, isLoading, isError } = useAdminCategories(params)

  const columns = useMemo(
    () => getColumns(onEdit, onDelete),
    [onEdit, onDelete]
  )

  if (isLoading) return <div className="flex-1 overflow-hidden"><DataTableLoader rowCount={params.size} /></div>
  
  if (isError) return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-destructive">
      <AlertCircle className="h-6 w-6" />
      <span className="text-sm font-medium">Failed to load categories.</span>
    </div>
  )

  if (!data?.items || data.items.length === 0) return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <Inbox className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">No categories yet</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Add the first category.</p>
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
        searchColumn="name"
        searchPlaceholder="Search categories..."
        enableRowSelection={true}
      />
    </div>
  )
}
