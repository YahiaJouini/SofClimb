import { useState, useEffect, useMemo, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Folder,
  ArrowRight2,
  ArrowLeft,
  Category2,
  CloseSquare,
  MedalStar,
} from "iconsax-react"
import { cn } from "@/lib/utils"
import { useCategories } from "@/hooks/query/useCategory"
import { CategorySidebarSkeleton } from "@/components/skeleton/CategorySidebarSkeleton"
import type { CategoryTree } from "@/types/category"
import { findPathToNode } from "@/lib/category"

type Props = {
  onSelect: (item: CategoryTree | null) => void
  selectedId: CategoryTree["id"] | null
  disabled?: boolean
  showCount?: boolean
  fireOnSelectOnMount?: boolean
}

const getAggregatedCount = (node: CategoryTree): number => {
  let sum = node.skill_count ?? 0
  for (const child of node.subcategories ?? []) {
    sum += getAggregatedCount(child)
  }
  return sum
}

export default function CategorySidebar({
  selectedId,
  onSelect,
  disabled = false,
  showCount = false,
  fireOnSelectOnMount = false,
}: Props) {
  const { data: items, isLoading } = useCategories({ count: showCount })
  const [stack, setStack] = useState<CategoryTree[]>([])
  const [direction, setDirection] = useState<1 | -1>(1)
  const didHydrate = useRef(false)

  const activeAncestorIds = useMemo(() => {
    if (!items || !selectedId) return new Set<number>()
    const ancestors = findPathToNode(items, selectedId)
    return new Set(ancestors?.map((n) => n.id) ?? [])
  }, [items, selectedId])

  useEffect(() => {
    if (!items) return

    if (!selectedId) {
      didHydrate.current = false
      setStack((prev) => {
        if (prev.length === 0) return prev
        setDirection(-1)
        return []
      })
      return
    }

    const path = findPathToNode(items, selectedId)
    if (!path) return

    const newStack = path.filter((n) => n.subcategories?.length)
    setStack((prev) => {
      const changed = prev.map((p) => p.id).join() !== newStack.map((n) => n.id).join()
      if (!changed) return prev
      setDirection(newStack.length < prev.length ? -1 : 1)
      return newStack
    })

    if (fireOnSelectOnMount && !didHydrate.current) {
      didHydrate.current = true
      onSelect(path[path.length - 1])
    }
  }, [items, selectedId, fireOnSelectOnMount, onSelect])

  if (isLoading && !items) return <CategorySidebarSkeleton />

  const currentParent = stack.at(-1) ?? null
  const currentItems = currentParent ? (currentParent.subcategories ?? []) : (items ?? [])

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
    enter:  (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
  }

  return (
    <div
      className={cn(
        "bg-sidebar flex h-full flex-col overflow-hidden transition-all duration-200",
        disabled && "pointer-events-none select-none opacity-50 grayscale-[0.5]",
      )}
    >
      {/* Header */}
      <div className="border-border bg-background z-10 flex h-14 shrink-0 items-center border-b px-4 shadow-sm">
        {currentParent ? (
          <button
            onClick={handleBack}
            disabled={disabled}
            className="text-muted-foreground hover:text-foreground flex min-w-0 flex-1 items-center gap-2 text-sm font-medium transition-colors outline-none disabled:opacity-50"
          >
            <ArrowLeft size="18" color="currentColor" className="shrink-0" />
            <span className="truncate">{currentParent.name}</span>
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Category2 size="18" variant="Bulk" color="currentColor" className="text-muted-foreground shrink-0" />
            <span className="text-foreground truncate text-sm font-semibold">Categories</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {!items?.length ? (
          <p className="text-muted-foreground px-4 py-6 text-center text-sm">No categories found.</p>
        ) : (
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentParent?.id ?? "root"}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="absolute inset-0 flex flex-col gap-1 overflow-y-auto p-3"
            >
              {currentParent && (
                <div className="border-border/50 mb-2 border-b pb-2">
                  <SidebarItem
                    item={currentParent}
                    isSelected={selectedId === currentParent.id}
                    isActiveParent={false}
                    displayCount={currentParent.skill_count ?? 0}
                    showCount={showCount}
                    onClick={() => onSelect(currentParent)}
                    isLeaf
                  />
                </div>
              )}

              {currentItems.map((item) => {
                const hasChildren = !!item.subcategories?.length
                const displayCount = stack.length === 0
                  ? getAggregatedCount(item)
                  : (item.skill_count ?? 0)

                return (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    isSelected={selectedId === item.id}
                    isActiveParent={activeAncestorIds.has(item.id)}
                    displayCount={displayCount}
                    showCount={showCount}
                    onClick={() => hasChildren ? handleDrillDown(item) : onSelect(item)}
                    isLeaf={!hasChildren}
                  />
                )
              })}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      <AnimatePresence>
        {selectedId && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-border bg-background shrink-0 overflow-hidden border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]"
          >
            <div className="p-3">
              <button
                type="button"
                onClick={() => onSelect(null)}
                disabled={disabled}
                className="text-destructive border-destructive/20 bg-destructive/5 hover:bg-destructive/10 hover:border-destructive/30 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition-colors outline-none disabled:opacity-50"
              >
                <CloseSquare size="16" variant="Bulk" color="currentColor" />
                Clear Selection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SidebarItem({
  item,
  isSelected,
  isActiveParent,
  displayCount,
  showCount,
  onClick,
  isLeaf,
}: {
  item: CategoryTree
  isSelected: boolean
  isActiveParent: boolean
  displayCount: number
  showCount: boolean
  onClick: () => void
  isLeaf: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={item.name}
      type="button"
      className={cn(
        "group flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors outline-none",
        isSelected
          ? "bg-primary/10 text-primary font-semibold"
          : isActiveParent
            ? "bg-accent/50 text-foreground font-medium"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {isLeaf ? (
          <MedalStar
            size="18"
            color="currentColor"
            variant={isSelected ? "Bulk" : "Outline"}
            className={cn("shrink-0", isSelected ? "text-primary opacity-100" : "opacity-40")}
          />
        ) : (
          <Folder
            size="18"
            color="currentColor"
            variant={isSelected || isActiveParent ? "Bulk" : "Outline"}
            className={cn("shrink-0", isSelected ? "text-primary opacity-100" : "opacity-50")}
          />
        )}
        <span className="truncate">{item.name}</span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {showCount && (
          <span
            className={cn(
               "rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums",
              isSelected || isActiveParent
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground group-hover:bg-muted-foreground/10",
            )}
          >
            {displayCount}
          </span>
        )}
        {!isLeaf && (
          <ArrowRight2
            size="16"
            color="currentColor"
            className="opacity-40 transition-transform group-hover:translate-x-0.5"
          />
        )}
      </div>
    </button>
  )
}