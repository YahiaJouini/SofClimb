import React from "react"
import { cn } from "@/lib/utils"

type Props = {
  name: string
  isSelected: boolean
  onClick?: () => void
  selectedVariant?: "primary" | "destructive"
  subtitle?: React.ReactNode
  children?: React.ReactNode
}

export function SkillPillBase({
  name,
  isSelected,
  onClick,
  selectedVariant = "primary",
  subtitle,
  children,
}: Props) {
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={cn(
        "group relative flex items-center justify-between overflow-hidden rounded-xl border p-3 transition-all duration-200 select-none",
        onClick && "cursor-pointer",
        isSelected
          ? selectedVariant === "primary"
            ? "border-primary bg-primary/[0.03] shadow-sm ring-1 ring-primary/20"
            : "border-destructive/60 bg-destructive/5 shadow-sm ring-1 ring-destructive/20"
          : "border-border/60 bg-card hover:border-primary/30 hover:bg-muted/40 hover:shadow-sm",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <span className="text-left text-[14px] font-semibold text-foreground transition-colors group-hover:text-primary wrap-break-word leading-tight">
          {name}
        </span>
        <div className="max-w-full flex items-center gap-2">
          {subtitle}
        </div>
      </div>

      {children && (
        <div className="ml-3 flex shrink-0 items-center gap-2">
          {children}
        </div>
      )}
    </div>
  )
}