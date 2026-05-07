import React from "react"
import { cn } from "@/lib/utils"

type Props = {
  name: string
  isSelected: boolean
  onClick?: () => void
  selectedVariant?: "primary" | "destructive"
  subtitle?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

export function SkillPillBase({
  name,
  isSelected,
  onClick,
  selectedVariant = "primary",
  subtitle,
  children,
  className,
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
        // Core Layout & Smooth Animations
        "group relative flex items-center justify-between overflow-hidden rounded-xl p-3.5 select-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 transition-all duration-300 ease-out",
        onClick && "cursor-pointer active:scale-[0.98]",
        
        // Solid Theme Inversion vs Soft Unselected Fill
        isSelected
          ? selectedVariant === "primary"
            ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
            : "bg-destructive text-destructive-foreground shadow-md shadow-destructive/20"
          : "bg-secondary/50 text-foreground hover:bg-secondary hover:shadow-sm",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
        {/* Softened font weight down from bold to medium */}
        <span className="text-sm font-medium tracking-wide">
          {name}
        </span>
        {subtitle && (
          <div className="flex max-w-full items-center gap-2">
            {subtitle}
          </div>
        )}
      </div>

      {children && (
        <div className="ml-4 flex shrink-0 items-center gap-2">
          {children}
        </div>
      )}
    </div>
  )
}