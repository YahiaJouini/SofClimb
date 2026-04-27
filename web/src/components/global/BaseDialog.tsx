import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface BaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}

export function BaseDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: BaseDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "border-border flex max-h-[85vh] flex-col overflow-hidden border p-0 sm:max-w-125 gap-0",
          className, 
        )}
      >
        <DialogHeader className="border-b px-5 py-4 pb-3">
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-muted-foreground">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
