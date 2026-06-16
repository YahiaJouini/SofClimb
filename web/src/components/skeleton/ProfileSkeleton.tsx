import { Skeleton } from "@/components/ui/skeleton"

export function LeftSectionSkeleton() {
  return (
    <div className="animate-in fade-in flex w-full flex-col gap-5 duration-500 md:w-[30%] md:border-r md:pr-6">
      {/* Profile Card Skeleton */}
      <div className="bg-card flex flex-col items-center gap-4 rounded-xl border p-6 shadow-sm">
        <Skeleton className="h-24 w-24 rounded-full" />
        <div className="flex w-full flex-col items-center gap-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>

      {/* About Card Skeleton */}
      <div className="bg-card flex flex-col gap-3 rounded-xl border p-5 shadow-sm">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[90%]" />
        <Skeleton className="h-4 w-[80%]" />
      </div>

      {/* Contact Card Skeleton */}
      <div className="bg-card flex flex-col gap-4 rounded-xl border p-5 shadow-sm">
        <Skeleton className="h-5 w-24" />
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-[80%]" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-[70%]" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProfileSectionSkeleton() {
  return (
    <div className="bg-card text-card-foreground animate-in fade-in rounded-xl border p-6 shadow-sm duration-500">
      <div className="mb-5 flex items-center justify-between border-b pb-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
      <div className="flex flex-col gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border border-dashed p-4"
          >
            <div className="flex justify-between">
              <Skeleton className="h-5 w-1/2" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
          </div>
        ))}
      </div>
    </div>
  )
}
