import { Skeleton } from "@/components/ui/skeleton"
import { TABLE_PAGE_SIZE } from "@/config/constants"

type Props =  {
  rowCount?: number
  searchable?: boolean
}

export function DataTableLoader({
  rowCount = TABLE_PAGE_SIZE,
  searchable = true
}: Props) {
  return (
    <div className="flex h-full flex-col">
      {/* ── Toolbar ───────────────────────────────── */}
      <div className="border-border flex shrink-0 items-center gap-3 border-b px-4 py-2.5">
        {searchable ? (
          <Skeleton className="h-8 w-56" />
        ) : (
          <div />
        )}

        <div className="ml-auto flex items-center gap-2">
          <Skeleton className="h-4 w-16" /> {/* total */}
          <Skeleton className="h-8 w-24" /> {/* columns btn */}
        </div>
      </div>

      {/* ── Body (your rows stay generic) ─────────── */}
      <div className="flex-1 overflow-hidden border-b">
        {Array.from({ length: rowCount }).map((_, i) => (
          <div
            key={i}
            className="flex items-center px-4 h-12 border-b last:border-b-0"
          >
            <Skeleton className="h-4.5 w-full" />
          </div>
        ))}
      </div>

      {/* ── Footer (always paginated) ─────────────── */}
      <div className="border-border flex shrink-0 items-center justify-between px-4 py-2.5">
        <Skeleton className="h-4 w-32" /> {/* page info */}

        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </div>
  )
}