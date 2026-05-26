import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function AdminOverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Stat cards row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="h-full">
            <CardContent className="flex items-start gap-4 px-4 pt-4">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="h-full">
            <CardHeader className="border-b pb-3">
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent className="px-4 pt-4">
              <Skeleton className="mx-auto h-[250px] w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="h-full">
          <CardHeader className="border-b pb-3">
            <Skeleton className="h-4 w-28" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 px-4 pt-4">
            <Skeleton className="h-[140px] w-[140px] rounded-full" />
            <div className="flex w-full justify-around">
              <Skeleton className="h-10 w-20" />
              <Skeleton className="h-10 w-20" />
            </div>
          </CardContent>
        </Card>
        <Card className="h-full lg:col-span-2">
          <CardHeader className="border-b pb-3">
            <Skeleton className="h-4 w-36" />
          </CardHeader>
          <CardContent className="px-4 pt-4">
            <Skeleton className="h-[200px] w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
