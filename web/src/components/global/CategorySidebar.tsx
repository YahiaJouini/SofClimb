import { cn } from "@/lib/utils"
import { Button } from "../ui/button"
import { Plus, Layers } from "lucide-react"
import type { CategoryCount } from "@/types/category"
import { useAuthStore } from "@/store/auth"

type Props = {
  items: CategoryCount[]
  onSelect: (id: CategoryCount["id"] | null) => void
  selectedId: CategoryCount["id"] | null
}

export default function CategorySidebar({
  items,
  selectedId,
  onSelect,
}: Props) {
  const { user } = useAuthStore()
  if (!user) return null

  return (
    <div className="border-border bg-card flex h-full flex-col gap-4 rounded-xl border shadow-sm">
      <div className="border-border space-y-1 border-b px-5 pt-5 pb-4">
        <div className="flex items-center gap-2">
          <Layers className="text-mainText h-4 w-4" />
          <span className="text-mainText text-xs font-semibold tracking-wider uppercase">
            Categories
          </span>
        </div>
        <h2 className="text-foreground text-lg font-semibold">
          Skills Library
        </h2>
      </div>

      {/* Items List */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {items.map((item) => {
          const isSelected = selectedId === item.id
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={cn(
                "group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                isSelected
                  ? "bg-accent text-theme"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="truncate font-medium">{item.name}</span>
              <span
                className={cn(
                  "ml-2 min-w-6 shrink-0 rounded-md px-2 py-1 text-center text-xs font-semibold tabular-nums transition-colors",
                  isSelected
                    ? "bg-theme text-primary-foreground"
                    : "bg-secondary text-secondary-foreground",
                )}
              >
                {item.skill_count}
              </span>
            </button>
          )
        })}
      </div>

      {/* HR Actions */}
      {user.system_role === "HR" && (
        <div className="border-border border-t px-3 py-3">
          <Button
            variant="outline"
            className="border-theme text-theme hover:bg-accent w-full justify-start gap-2 border-dashed"
          >
            <Plus className="h-4 w-4" />
            Add new category
          </Button>
        </div>
      )}
    </div>
  )
}
