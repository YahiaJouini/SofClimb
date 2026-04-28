import type {
    ColumnDef,
    ColumnFiltersState,
    ExpandedState,
    PaginationState,
    RowSelectionState,
    VisibilityState,
} from "@tanstack/react-table"
import {
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFilteredRowModel,
    useReactTable,
} from "@tanstack/react-table"
import { Download, Search, SlidersHorizontal } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { TABLE_PAGE_SIZE_OPTIONS } from "@/config/constants"
import { buildPageNumbers } from "@/lib/pagination"


export interface DataTableProps<TData extends { id: string | number }, TValue = unknown> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  total: number
  page: number
  pageSize?: number
  pages: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  searchColumn?: string
  searchPlaceholder?: string
  enableRowSelection?: boolean
  initialColumnVisibility?: VisibilityState
  exportFilename?: string
}

export function DataTable<TData extends { id: string | number }, TValue = unknown>({
  columns,
  data,
  total,
  page,
  pageSize = TABLE_PAGE_SIZE_OPTIONS[0],
  pages,
  onPageChange,
  onPageSizeChange,
  searchColumn,
  searchPlaceholder = "Search...",
  enableRowSelection = true,
  initialColumnVisibility,
  exportFilename = "export.csv",
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    initialColumnVisibility || {}
  )
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [expanded, setExpanded] = useState<ExpandedState>({})

  const pagination: PaginationState = {
    pageIndex: page - 1,
    pageSize,
  }

  const activeColumns = useMemo(() => {
    return enableRowSelection ? columns : columns.filter((col) => col.id !== "select")
  }, [columns, enableRowSelection])

  const table = useReactTable({
    data,
    columns: activeColumns,
    rowCount: total,
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      columnFilters,
      columnVisibility,
      rowSelection,
      expanded,
    },
    enableRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    manualPagination: true,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater(pagination) : updater
      onPageChange(next.pageIndex + 1)
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
  })

  const handleExportCSV = () => {
    const visibleColumns = table.getVisibleLeafColumns().filter((col) => col.id !== "select")
    const headers = visibleColumns
      .map((col) => (typeof col.columnDef.header === "string" ? col.columnDef.header : col.id))
      .join(",")

    const rows = table.getRowModel().rows.map((row) => {
      return visibleColumns
        .map((col) => {
          const val = row.getValue(col.id)
          const formattedVal = typeof val === "string" ? `"${val.replace(/"/g, '""')}"` : (val ?? "")
          return formattedVal
        })
        .join(",")
    })

    const csvContent = [headers, ...rows].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", exportFilename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const selectedRows = table.getSelectedRowModel().rows
  const selectedCount = selectedRows.length
  const hasSelection = selectedCount > 0

  const pageNumbers = buildPageNumbers(page, pages)

  return (
    <div className="flex h-full flex-col">
      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="border-border flex shrink-0 items-center gap-3 border-b px-4 py-2.5">
        {searchColumn && (
          <div className="relative w-56">
            <Search className="text-muted-foreground absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
            <Input
              placeholder={searchPlaceholder}
              value={(table.getColumn(searchColumn)?.getFilterValue() as string) ?? ""}
              onChange={(e) => table.getColumn(searchColumn)?.setFilterValue(e.target.value)}
              className="h-8 pl-8 text-sm"
            />
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          <span className="text-muted-foreground text-xs tabular-nums">{total} total</span>

<Button variant="outline" size="sm" className="h-8 gap-2" onClick={handleExportCSV}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuLabel className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                Toggle Columns
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllColumns()
                .filter((col) => col.getCanHide())
                .map((col) => (
                  <DropdownMenuCheckboxItem
                    key={col.id}
                    className="text-sm capitalize"
                    checked={col.getIsVisible()}
                    onCheckedChange={(val) => col.toggleVisibility(val)}
                  >
                    {col.id.replace(/_/g, " ")}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={activeColumns.length} className="h-24 text-center text-muted-foreground">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Server-side Pagination ───────────────────────────────────── */}
      {pages > 1 && (
        <div className="border-border flex shrink-0 items-center justify-between border-t px-4 py-2.5">
          {/* Left: selection count, page info, size picker */}
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground text-xs tabular-nums">
              {hasSelection
                ? `${selectedCount} of ${total} row(s) selected`
                : `Page ${page} of ${pages}`}
            </p>

            {onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-xs">Rows per page</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(val) => onPageSizeChange(Number(val))}
                >
                  <SelectTrigger className="h-7 w-[65px] text-xs">
                    <SelectValue placeholder={pageSize} />
                  </SelectTrigger>
                  <SelectContent side="top">
                    {TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                      <SelectItem key={size} value={String(size)} className="text-xs">
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Right: page controls */}
          <Pagination className="mx-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => table.previousPage()}
                  aria-disabled={!table.getCanPreviousPage()}
                  className={
                    !table.getCanPreviousPage()
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {pageNumbers.map((p, i) =>
                p === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink
                      isActive={p === page}
                      onClick={() => onPageChange(p as number)}
                      className="cursor-pointer"
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => table.nextPage()}
                  aria-disabled={!table.getCanNextPage()}
                  className={
                    !table.getCanNextPage()
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Single-page footer info (no pagination nav needed) */}
      {pages <= 1 && total > 0 && (
        <div className="border-border flex shrink-0 items-center justify-between border-t px-4 py-2.5">
          <p className="text-muted-foreground text-xs tabular-nums">
            {hasSelection
              ? `${selectedCount} of ${total} row(s) selected`
              : `${total} row(s)`}
          </p>

          {onPageSizeChange && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-xs">Rows per page</span>
              <Select
                value={String(pageSize)}
                onValueChange={(val) => onPageSizeChange(Number(val))}
              >
                <SelectTrigger className="h-7 w-[65px] text-xs">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                    <SelectItem key={size} value={String(size)} className="text-xs">
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}
    </div>
  )
}