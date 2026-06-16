import { useNavigate } from "@tanstack/react-router"
import { ArrowLeft2 } from "iconsax-react"
import { Button } from "@/components/ui/button"

type Props = {
  title: string
  description?: string
  icon?: React.ComponentType<{
    className?: string
    size?: number | string
    color?: string
  }>
  showBack?: boolean
  backLabel?: string
  actions?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  showBack,
  backLabel = "Back",
  actions,
}: Props) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-1 pb-6 md:pb-8">
      {showBack && (
        <div className="mb-2">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground -ml-2 gap-1.5 px-3 text-sm font-medium"
            onClick={() => navigate({ to: ".." })}
          >
            <ArrowLeft2 size="16" variant="Outline" color="currentColor" />
            {backLabel}
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <Icon className="h-6 w-6" color="currentColor" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold tracking-tight md:text-2xl">
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground text-xs md:text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
    </div>
  )
}
