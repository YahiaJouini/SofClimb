import { cn } from "@/lib/utils"

type Props = {
  children: React.ReactNode
  className?: string
  align?: "left" | "center" | "right"
  truncate?: boolean
}

export function TableCell({
  children,
  className,
  align = "left",
  truncate = true,
}: Props) {
  return (
    <div
      className={cn(
        "flex min-h-12 items-center px-4 py-2",
        align === "center" && "justify-center text-center",
        align === "right" && "justify-end text-right",
        className,
      )}
    >
      <div className={cn("w-full", truncate && "truncate whitespace-nowrap")}>
        {children || <span className="text-muted-foreground/40">—</span>}
      </div>
    </div>
  )
}
