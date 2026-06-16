import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
  onInteractOutside?: (e: Event) => void
}

export function BaseDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
  onInteractOutside,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onInteractOutside={onInteractOutside}
        className={cn(
          "border-border flex max-h-[90vh] max-w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden border p-0 sm:max-w-[85%] lg:max-w-200",
          className,
        )}
      >
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl leading-none font-semibold tracking-tight">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-muted-foreground text-sm">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && (
          <DialogFooter className="flex items-center justify-end border-t">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
