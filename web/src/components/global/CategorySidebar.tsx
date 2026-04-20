import { useState } from "react"
import { cn } from "@/lib/utils"
import { Layers, ChevronRight, Hash } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useCategories } from "@/hooks/query/useCategory"
import Loader from "@/components/svg/Loader"
import type { CategoryTree } from "@/types/category"

type Props = {
  onSelect: (item: CategoryTree) => void
  selectedSlug: CategoryTree["slug"] | null
}

export default function CategorySidebar({ selectedSlug, onSelect }: Props) {
  const { data: items, isLoading } = useCategories({ count: true })

  return (
    <div className="flex h-full flex-col">
      {/* Sidebar header — matches topbar height */}
      <div className="border-border flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <Layers className="text-muted-foreground h-4 w-4" />
        <span className="text-foreground text-sm font-semibold">
          Categories
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {isLoading ? (
          <div className="flex-center py-8">
            <Loader />
          </div>
        ) : !items || items.length === 0 ? (
          <p className="text-muted-foreground px-2 py-4 text-center text-xs">
            No categories found.
          </p>
        ) : (
          <div className="space-y-0.5">
            {items.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                level={0}
                selectedSlug={selectedSlug}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SidebarItem({
  item,
  level,
  onSelect,
  selectedSlug,
}: {
  item: CategoryTree
  level: number
} & Pick<Props, "selectedSlug" | "onSelect">) {
  const hasSelectedChild = (cat: CategoryTree): boolean => {
    if (cat.slug === selectedSlug) return true
    return cat.subcategories.some(hasSelectedChild)
  }

  const [isOpen, setIsOpen] = useState(() =>
    item.subcategories.some(hasSelectedChild),
  )
  const isParent = item.subcategories.length > 0
  const isSelected = selectedSlug === item.slug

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
            "group flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm outline-none",
            isSelected
              ? "bg-accent text-accent-foreground font-semibold"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
            level > 0 && "ml-3 w-[calc(100%-0.75rem)]",
          )}
        >
          <div className="flex items-center gap-2 truncate">
            {isParent ? (
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                  isOpen && "rotate-90",
                )}
              />
            ) : (
              <Hash className="h-3 w-3 shrink-0 opacity-40" />
            )}
            <span className="truncate text-[13px]">{item.name}</span>
          </div>

          <span
            className={cn(
              "ml-2 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
              isSelected
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {item.skill_count}
          </span>
        </button>
      </CollapsibleTrigger>

      {isParent && (
        <CollapsibleContent className="space-y-0.5 overflow-hidden">
          {item.subcategories.map((sub) => (
            <SidebarItem
              key={sub.id}
              item={sub}
              level={level + 1}
              selectedSlug={selectedSlug}
              onSelect={onSelect}
            />
          ))}
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}
