import { Skeleton } from "@/components/ui/skeleton"

export function SkillPillSkeleton() {
  return (
    <div className="border-border/50 bg-card/50 flex items-center justify-between overflow-hidden rounded-xl border p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-[60%]" />
        <Skeleton className="h-3 w-[40%]" />
      </div>
    </div>
  )
}

export function SkillGridSkeleton() {
  return (
    <div
      className="grid gap-2"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
      }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <SkillPillSkeleton key={i} />
      ))}
    </div>
  )
}
