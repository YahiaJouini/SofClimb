import { Skeleton } from "@/components/ui/skeleton"

export function MySkillsSkeleton() {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 mb-16">
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={i}>
            <Skeleton className="mb-3 ml-1 h-3 w-28 rounded" />
            <div
              className="grid gap-3"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
              }}
            >
              {Array.from({ length: Math.floor(Math.random() * 3) + 2 }).map((_, j) => (
                // eslint-disable-next-line react/no-array-index-key
                <div key={j} className="flex min-h-18 items-center justify-between rounded-xl border border-border/60 bg-card p-3">
                  <div className="flex flex-col gap-2 w-full pr-12">
                    <Skeleton className="h-3.5 w-3/4 rounded max-w-35" />
                    <Skeleton className="h-3 w-16 rounded" />
                  </div>
                  <div className="flex gap-2 shrink-0">
                     <Skeleton className="h-8 w-8 rounded-md" />
                     <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}