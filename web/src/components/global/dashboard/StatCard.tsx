import type { Icon } from "iconsax-react"
import { ArrowUp2, ArrowDown2 } from "iconsax-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatCardProps = {
  title: string
  value: string | number
  icon: Icon
  description?: string
  trend?: {
    value: number
    direction: "up" | "down"
  }
  className?: string
}

export function StatCard({
  title,
  value,
  icon: IconComponent,
  description,
  trend,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="flex items-start gap-4 px-4 pt-4">
        <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
          <IconComponent size={20} color="currentColor" variant="Bold" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-muted-foreground text-xs font-medium">{title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-foreground text-2xl font-semibold tracking-tight">
              {value}
            </span>
            {trend && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-medium",
                  trend.direction === "up"
                    ? "text-success"
                    : "text-destructive",
                )}
              >
                {trend.direction === "up" ? (
                  <ArrowUp2 size={12} color="currentColor" variant="Bold" />
                ) : (
                  <ArrowDown2 size={12} color="currentColor" variant="Bold" />
                )}
                {trend.value}%
              </span>
            )}
          </div>
          {description && (
            <p className="text-muted-foreground text-xs">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
