import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "../ui/button"
import { Plus, Layers, ChevronRight, Hash } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import type { CategoryTree } from "@/types/category"
import { useAuthStore } from "@/store/auth"

type Props = {
  items: CategoryTree[]
  onSelect: (item: CategoryTree | null) => void
  selectedId: number | null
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

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <div className="space-y-1">
          {items.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              level={0}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>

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

function SidebarItem({
  item,
  level,
  selectedId,
  onSelect,
}: {
  item: CategoryTree
  level: number
  selectedId: Props["selectedId"]
  onSelect: Props["onSelect"]
}) {
  const [isOpen, setIsOpen] = useState(false)
  const isParent = item.subcategories.length > 0
  const isSelected = selectedId === item.id

  const handleToggle = (e: React.MouseEvent) => {
    if (isParent) {
      e.stopPropagation()
      setIsOpen(!isOpen)
    } else {
      onSelect(item)
    }
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
      <CollapsibleTrigger asChild>
        <button
          onClick={handleToggle}
          className={cn(
            "group flex w-full items-center justify-between rounded-lg py-2 pr-2 text-sm transition-all duration-150 outline-none",
            isSelected
              ? "bg-accent text-theme"
              : "text-muted-foreground hover:bg-muted/50",
            level > 0 && "ml-4 w-[calc(100%-1rem)]",
          )}
          style={{ paddingLeft: `${level === 0 ? 0.75 : 0.5}rem` }}
        >
          <div className="flex items-center gap-2 truncate">
            {isParent ? (
              <ChevronRight
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform duration-200",
                  isOpen && "rotate-90",
                )}
              />
            ) : (
              <Hash className="h-3 w-3 shrink-0 opacity-50" />
            )}
            <span
              className={cn(
                "truncate",
                isSelected ? "font-semibold" : "font-medium",
              )}
            >
              {item.name}
            </span>
          </div>

          <span
            className={cn(
              "ml-2 min-w-6 shrink-0 rounded-md px-1.5 py-0.5 text-center text-[10px] font-bold tabular-nums",
              isSelected
                ? "bg-theme text-primary-foreground"
                : "bg-secondary text-secondary-foreground",
            )}
          >
            {item.skill_count}
          </span>
        </button>
      </CollapsibleTrigger>

      {isParent && (
        <CollapsibleContent className="data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down space-y-1 overflow-hidden">
          {item.subcategories.map((sub) => (
            <SidebarItem
              key={sub.id}
              item={sub}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}
