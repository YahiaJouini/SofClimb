import { Separator } from "@/components/ui/separator"

interface FormSectionDividerProps {
  title?: string
  description?: string
  className?: string
}

export function FormSectionDivider({
  title,
  description,
  className,
}: FormSectionDividerProps) {
  return (
    <div className={`flex flex-col gap-1.5 py-1 ${className || ""}`}>
      <Separator className="bg-border" />
      {title && (
        <div className="space-y-0.5">
          <h4 className="text-sm font-semibold tracking-tight">{title}</h4>
          {description && (
            <p className="text-muted-foreground text-xs">{description}</p>
          )}
        </div>
      )}
    </div>
  )
}
