import type { Icon } from "iconsax-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type ChartCardProps = {
  title: string
  icon: Icon
  description?: string
  children: React.ReactNode
  className?: string
  contentClassName?: string
}

export function ChartCard({
  title,
  icon: IconComponent,
  description,
  children,
  className,
  contentClassName,
}: ChartCardProps) {
  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="border-b pb-3">
        <div className="flex items-center gap-2">
          <IconComponent
            size={18}
            color="currentColor"
            variant="Bold"
            className="text-primary"
          />
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
        </div>
        {description && (
          <p className="text-muted-foreground text-xs">{description}</p>
        )}
      </CardHeader>
      <CardContent className={cn("px-4 pt-4", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  )
}
