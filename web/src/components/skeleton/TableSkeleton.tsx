import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export interface TableSkeletonProps {
  columnCount?: number
  rowCount?: number
  searchable?: boolean
}

const WIDTHS = ["w-[40%]", "w-[70%]", "w-[50%]", "w-[90%]", "w-[60%]", "w-[80%]"]

export function TableBodySkeleton({ columnCount = 5, rowCount = 10 }: { columnCount?: number, rowCount?: number }) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <TableRow key={rowIndex} className="hover:bg-transparent">
          {Array.from({ length: columnCount }).map((_, colIndex) => {
            const isFirst = colIndex === 0
            const isLast = colIndex === columnCount - 1
            const randomWidth = WIDTHS[(rowIndex + colIndex) % WIDTHS.length]

            return (
              <TableCell key={colIndex} className="p-4 align-middle">
                {isFirst ? (
                  <Skeleton className="h-4 w-4 rounded" />
                ) : isLast ? (
                  <div className="flex justify-end">
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                ) : (
                  <Skeleton className={`h-4 ${randomWidth}`} />
                )}
              </TableCell>
            )
          })}
        </TableRow>
      ))}
    </>
  )
}

export function TableSkeleton({
  columnCount = 5,
  rowCount = 10,
  searchable = true,
}: TableSkeletonProps) {
  return (
    <div className="flex h-full flex-col space-y-4">
      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        {searchable ? (
          <Skeleton className="h-8 w-[250px]" />
        ) : (
          <div />
        )}
        <div className="flex items-center space-x-2">
          <Skeleton className="h-8 w-[80px]" />
        </div>
      </div>

      <div className="rounded-md border flex-1">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {Array.from({ length: columnCount }).map((_, i) => (
                <TableHead key={i} className="h-10">
                  <Skeleton className="h-4 w-full max-w-[120px]" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableBodySkeleton columnCount={columnCount} rowCount={rowCount} />
          </TableBody>
        </Table>
      </div>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-[150px]" />
        <div className="flex items-center space-x-2">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </div>
    </div>
  )
}
