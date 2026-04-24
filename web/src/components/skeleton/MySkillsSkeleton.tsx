import { Skeleton } from "@/components/ui/skeleton"

export function MySkillsSkeleton() {
  return (
    <div className="mb-16">
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="mb-3 ml-1 h-3 w-28 rounded" />
            <div
              className="grid gap-3"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
              }}
            >
              {Array.from({ length: Math.floor(Math.random() * 3) + 2 }).map(
                (_, j) => (
                  <div
                    key={j}
                    className="border-border/60 bg-card flex min-h-18 items-center justify-between rounded-xl border p-3"
                  >
                    <div className="flex w-full flex-col gap-2 pr-12">
                      <Skeleton className="h-3.5 w-3/4 max-w-35 rounded" />
                      <Skeleton className="h-3 w-16 rounded" />
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Skeleton className="h-8 w-8 rounded-md" />
                      <Skeleton className="h-8 w-8 rounded-md" />
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
