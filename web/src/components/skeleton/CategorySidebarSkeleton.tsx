import { Skeleton } from "@/components/ui/skeleton"

export function CategorySidebarSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-border flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <Skeleton className="h-4 w-4 rounded-sm" />
        <Skeleton className="h-4 w-24 rounded" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={i} className="space-y-2">
            <div className="flex items-center justify-between px-2 py-1.5">
              <div className="flex w-full items-center gap-2 pr-6">
                <Skeleton className="h-3.5 w-3.5 rounded-sm" />
                <Skeleton 
                  className="h-4 rounded w-[60%]" 
                />
              </div>
              <Skeleton className="h-4 w-6 rounded" />
            </div>
            {/* Indented children skeleton */}
            {i % 3 === 0 && (
              <div className="space-y-2 pl-6">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <Skeleton className="h-3 w-32 rounded" />
                  <Skeleton className="h-3 w-6 rounded" />
                </div>
                <div className="flex items-center justify-between px-2 py-1.5">
                  <Skeleton className="h-3 w-24 rounded" />
                  <Skeleton className="h-3 w-6 rounded" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}