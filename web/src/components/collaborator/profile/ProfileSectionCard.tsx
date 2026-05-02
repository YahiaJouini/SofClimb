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
        "main-card text-card-foreground rounded-md border p-6 shadow-sm",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
