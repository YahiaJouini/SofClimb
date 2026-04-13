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
      <DialogContent className={cn("sm:max-w-125 flex flex-col max-h-[85vh] p-0 overflow-hidden", className)}>
        <DialogHeader className="px-5 py-4 pb-3 border-b">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription className="text-muted-foreground">{description}</DialogDescription>}
        </DialogHeader>
        <div className="px-5 pb-5 pt-3 flex flex-col flex-1 overflow-hidden min-h-0">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
