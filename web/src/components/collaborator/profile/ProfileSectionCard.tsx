import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export default function ProfileSectionCard({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-card text-card-foreground rounded-md border shadow-sm p-6",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
