import { useNavigate } from "@tanstack/react-router"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PageHeaderProps {
  title: string
  description?: string
  icon?: React.ComponentType<{
    className?: string
    size?: number | string
    color?: string
  }>
  showBack?: boolean
  actions?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  showBack,
  actions,
}: PageHeaderProps) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-1 pb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && (
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={() => navigate({ to: ".." })}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
                <Icon className="h-6 w-6" color="currentColor" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {description && (
                <p className="text-muted-foreground text-sm">{description}</p>
              )}
            </div>
          </div>
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
    </div>
  )
}
