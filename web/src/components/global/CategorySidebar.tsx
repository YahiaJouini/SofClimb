import { useState, useEffect, useRef, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Layers, ChevronRight, ChevronLeft, Hash } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCategories } from "@/hooks/query/useCategory"
import { CategorySidebarSkeleton } from "@/components/skeleton/CategorySidebarSkeleton"
import type { CategoryTree } from "@/types/category"
import { findPathToNode } from "@/lib/category"

type Props = {
  onSelect: (item: CategoryTree) => void
  selectedId: CategoryTree["id"] | null
}

const getAggregatedCount = (node: CategoryTree): number => {
  let sum = node.skill_count ?? 0
  if (node.subcategories && node.subcategories.length > 0) {
    for (const child of node.subcategories) {
      sum += getAggregatedCount(child)
    }
  }
  return sum
}

export default function CategorySidebar({ selectedId, onSelect }: Props) {
  const { data: items, isLoading } = useCategories({ count: true })

  const [stack, setStack] = useState<CategoryTree[]>([])
  const [direction, setDirection] = useState<1 | -1>(1)

  const activeAncestorIds = useMemo(() => {
    if (!items || !selectedId) return new Set<number>()
    const ancestors = findPathToNode(items, selectedId)
    return new Set(ancestors?.map((n) => n.id) || [])
  }, [items, selectedId])

  useEffect(() => {
    if (!items) return

    if (selectedId) {
      const path = findPathToNode(items, selectedId)

      if (path) {
        const newStack = path.filter(
          (node) => node.subcategories && node.subcategories.length > 0,
        )

        setStack((prev) => {
          const prevIds = prev.map((p) => p.id).join(",")
          const newIds = newStack.map((n) => n.id).join(",")

          if (prevIds !== newIds) {
            setDirection(newStack.length < prev.length ? -1 : 1)
            return newStack
          }

          return prev
        })
      }
    } else {
      setStack((prev) => {
        if (prev.length > 0) {
          setDirection(-1)
          return []
        }
        return prev
      })
    }
  }, [items, selectedId])

  if (isLoading) {
    return <CategorySidebarSkeleton />
  }

  const isRoot = stack.length === 0
  const currentParent = !isRoot ? stack[stack.length - 1] : null
  const currentItems = currentParent ? currentParent.subcategories : items || []

  const handleDrillDown = (item: CategoryTree) => {
    setDirection(1)
    setStack((prev) => [...prev, item])
    onSelect(item)
  }

  const handleBack = () => {
    setDirection(-1)
    setStack((prev) => prev.slice(0, -1))
  }

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  }

  return (
    <div className="bg-background flex h-full flex-col overflow-hidden">
      <div className="border-border bg-background z-10 flex h-14 shrink-0 items-center border-b px-4">
        {currentParent ? (
          <button
            onClick={handleBack}
            className="text-muted-foreground hover:text-foreground flex items-center text-sm font-semibold transition-colors outline-none"
          >
            <ChevronLeft className="mr-1 h-4 w-4 shrink-0" />
            <span className="truncate">{currentParent.name}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <Layers className="text-muted-foreground h-4 w-4 shrink-0" />
            <span className="text-foreground text-sm font-semibold">
              Categories
            </span>
          </div>
        )}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {!items || items.length === 0 ? (
          <p className="text-muted-foreground px-2 py-4 text-center text-xs">
            No categories found.
          </p>
        ) : (
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentParent ? currentParent.id : "root"}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="absolute inset-0 flex flex-col gap-0.5 overflow-y-auto p-3"
            >
              {currentParent && (
                <div className="border-border/50 mb-2 border-b pb-2">
                  <SidebarItem
                    item={currentParent}
                    label={`All ${currentParent.name}`}
                    isSelected={selectedId === currentParent.id}
                    isActiveParent={false}
                    displayCount={currentParent.skill_count ?? 0}
                    onClick={() => onSelect(currentParent)}
                    isLeaf
                  />
                </div>
              )}

              {currentItems.map((item) => {
                const hasChildren =
                  item.subcategories && item.subcategories.length > 0
                const displayCount = isRoot
                  ? getAggregatedCount(item)
                  : (item.skill_count ?? 0)

                return (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    label={item.name}
                    isSelected={selectedId === item.id}
                    isActiveParent={activeAncestorIds.has(item.id)}
                    displayCount={displayCount}
                    onClick={() =>
                      hasChildren ? handleDrillDown(item) : onSelect(item)
                    }
                    isLeaf={!hasChildren}
                  />
                )
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

function SidebarItem({
  item,
  label,
  isSelected,
  isActiveParent,
  displayCount,
  onClick,
  isLeaf,
}: {
  item: CategoryTree
  label: string
  isSelected: boolean
  isActiveParent: boolean
  displayCount: number
  onClick: () => void
  isLeaf: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors outline-none",
        isSelected
          ? "bg-accent text-accent-foreground font-semibold"
          : isActiveParent // 3. Subtly highlight the parent containing the active item
            ? "bg-accent/50 text-foreground font-medium"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <div className="flex items-center gap-2 truncate">
        {isLeaf ? (
          <Hash className="h-3 w-3 shrink-0 opacity-40" />
        ) : (
          <Layers className="h-3.5 w-3.5 shrink-0 opacity-40" />
        )}
        <span className="truncate text-[13px]">{label}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
            isSelected || isActiveParent
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground",
          )}
        >
          {displayCount}
        </span>
        {!isLeaf && (
          <ChevronRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5" />
        )}
      </div>
    </button>
  )
}
