import { Button } from "@/components/ui/button"
import { Edit2, Trash } from "iconsax-react"
import { cn } from "@/lib/utils"

type Props = {
  onEdit: () => void
  onDelete: () => void
  children: React.ReactNode
  className?: string
}

export default function ProfileItemCard({
  onEdit,
  onDelete,
  children,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "group border-border/50 hover:border-border hover:bg-secondary/40 relative flex flex-col rounded-xl border p-5 transition-colors",
        className,
      )}
    >
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <Button onClick={onEdit} variant="ghost" aria-label="Edit item">
          <Edit2 size="16" variant="Outline" color="currentColor" />
          <span className="hidden text-xs font-medium sm:inline">Edit</span>
        </Button>

        <Button
          onClick={onDelete}
          variant="destructive"
          aria-label="Delete item"
        >
          <Trash size="16" variant="Outline" color="currentColor" />
          <span className="hidden text-xs font-medium sm:inline">Delete</span>
        </Button>
      </div>

      {/* The rest of the content passed via children */}
      {/* Adding a relative wrapper ensures text doesn't overflow under the absolute buttons */}
      <div className="relative pr-24 sm:pr-40">{children}</div>
    </div>
  )
}
