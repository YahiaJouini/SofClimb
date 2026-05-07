import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  items: string[]
  variant?: "default" | "secondary" | "outline"
  className?: string
}

/**
 * Renders a labelled group of skill / tag badges.
 * Used for technical, soft, and tool skill categories.
 */
export function CVBadgeGroup({ label, items, variant = "secondary", className }: Props) {
  if (items.length === 0) return null

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <Badge key={item} variant={variant} className="text-xs font-medium">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  )
}
