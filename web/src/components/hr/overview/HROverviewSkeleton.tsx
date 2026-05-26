import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function HROverviewSkeleton() {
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

      {/* Middle row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="h-full">
            <CardHeader className="border-b pb-3">
              <Skeleton className="h-4 w-28" />
            </CardHeader>
            <CardContent className="px-4 pt-4">
              <Skeleton className="mx-auto h-36 w-36 rounded-full" />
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
              <Skeleton className="h-56 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Full width chart */}
      <Card className="h-full">
        <CardHeader className="border-b pb-3">
          <Skeleton className="h-4 w-40" />
        </CardHeader>
        <CardContent className="px-4 pt-4">
          <Skeleton className="h-64 w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  )
}
