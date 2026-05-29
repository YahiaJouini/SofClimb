export function CategoryCardSkeleton() {
  return (
    <div className="bg-card border-border animate-pulse overflow-hidden rounded-xl border">
      <div className="flex items-center gap-3 px-5 py-4">
        {/* Icon placeholder */}
        <div className="bg-muted h-10 w-10 shrink-0 rounded-lg" />

        {/* Text placeholders */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="bg-muted h-4 w-2/5 rounded" />
          <div className="bg-muted/60 h-3 w-1/4 rounded" />
        </div>

        {/* Stat pills */}
        <div className="hidden items-center gap-2 sm:flex">
          <div className="bg-muted h-6 w-20 rounded-lg" />
          <div className="bg-muted h-6 w-16 rounded-lg" />
        </div>

        {/* Action + chevron */}
        <div className="bg-muted h-8 w-8 rounded-md" />
        <div className="bg-muted h-4 w-4 rounded" />
      </div>
    </div>
  )
}
