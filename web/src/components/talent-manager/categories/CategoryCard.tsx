import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Folder2,
  MedalStar,
  Edit2,
  Trash,
  AddCircle,
  ArrowDown2,
  More,
  Code1,
  Calendar,
  HashtagSquare,
  Layer,
  Book1,
} from "iconsax-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { TMCategoryTree } from "@/types/talent-manager/category"

// ─── Types ──────────────────────────────────────────────────────────

type CategoryCardProps = {
  category: TMCategoryTree
  isExpanded: boolean
  onToggle: () => void
  onEdit: (cat: {
    id: number
    name: string
    slug: string
    parent_id: number | null
  }) => void
  onDelete: (category: { id: number; name: string; totalSubcategories: number; totalSkills: number }) => void
  onAddSubcategory: (parent: { id: number; name: string }) => void
  /** Depth level for visual nesting (0 = root) */
  depth?: number
  /** Parent ID for edit context */
  parentId?: number | null
}

// ─── Date formatter ─────────────────────────────────────────────────

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

// ─── Helper: count all descendants recursively ──────────────────────

function countAllDescendants(node: TMCategoryTree): number {
  let count = node.subcategories.length
  for (const child of node.subcategories) {
    count += countAllDescendants(child)
  }
  return count
}

// ─── Recursive Subcategory Node ─────────────────────────────────────

function SubcategoryNode({
  node,
  depth,
  parentId,
  onEdit,
  onDelete,
  onAddSubcategory,
}: {
  node: TMCategoryTree
  depth: number
  parentId: number
  onEdit: CategoryCardProps["onEdit"]
  onDelete: CategoryCardProps["onDelete"]
  onAddSubcategory: CategoryCardProps["onAddSubcategory"]
}) {
  const [expanded, setExpanded] = useState(false)
  const hasChildren = node.subcategories.length > 0

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        className="border-border/60 hover:bg-accent/50 group flex items-center gap-3 border-b px-4 py-3 last:border-b-0 transition-colors"
        style={{ paddingLeft: `${depth * 20 + 16}px` }}
      >
        {/* Nesting indicator + icon */}
        <div className="border-primary/20 flex items-center gap-2 border-l-2 pl-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => setExpanded((p) => !p)}
              className="ml-1 flex items-center"
            >
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.15 }}
              >
                <ArrowDown2
                  size="13"
                  color="currentColor"
                  className="text-muted-foreground"
                />
              </motion.div>
            </button>
          ) : null}
          <MedalStar
            size="18"
            variant="Bulk" color="currentColor"
            className="text-primary/60 shrink-0"
          />
        </div>

        {/* Name */}
        <span className="text-foreground min-w-0 flex-1 truncate text-sm font-medium">
          {node.name}
        </span>

        {/* Slug */}
        <span className="text-muted-foreground bg-muted hidden items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] sm:flex">
          <Code1 size="12" color="currentColor" />
          {node.slug}
        </span>

        {/* Skill count */}
        <div className="bg-primary/8 text-primary flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
          <HashtagSquare size="13" color="currentColor" variant="Bulk" />
          {node.skill_count}
        </div>

        {/* Training count */}
        <div className="flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          <Book1 size="13" color="currentColor" variant="Bulk" />
          {node.training_count}
        </div>

        {/* Date */}
        <span className="text-muted-foreground hidden items-center gap-1 text-xs tabular-nums lg:flex">
          <Calendar size="12" color="currentColor" />
          {fmt.format(new Date(node.created_at))}
        </span>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground h-7 w-7"
            onClick={() =>
              onEdit({
                id: node.id,
                name: node.name,
                slug: node.slug,
                parent_id: parentId,
              })
            }
          >
            <Edit2 size="15" color="currentColor" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-primary h-7 w-7"
            onClick={() =>
              onAddSubcategory({ id: node.id, name: node.name })
            }
          >
            <AddCircle size="15" color="currentColor" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive h-7 w-7"
            onClick={() => onDelete({
              id: node.id,
              name: node.name,
              totalSubcategories: countAllDescendants(node),
              totalSkills: node.total_skill_count,
            })}
          >
            <Trash size="15" color="currentColor" />
          </Button>
        </div>
      </motion.div>

      {/* Recursive children */}
      <AnimatePresence initial={false}>
        {expanded && hasChildren && (
          <motion.div
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            {node.subcategories.map((child) => (
              <SubcategoryNode
                key={child.id}
                node={child}
                depth={depth + 1}
                parentId={node.id}
                onEdit={onEdit}
                onDelete={onDelete}
                onAddSubcategory={onAddSubcategory}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main Card ──────────────────────────────────────────────────────

export function CategoryCard({
  category,
  isExpanded,
  onToggle,
  onEdit,
  onDelete,
  onAddSubcategory,
}: CategoryCardProps) {
  return (
    <div
      className={cn(
        "bg-card border-border overflow-hidden rounded-xl border transition-shadow",
        isExpanded && "ring-primary/10 shadow-sm ring-1",
      )}
    >
      {/* ── Card Header ─────────────────────────────────────────── */}
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "flex w-full items-center gap-3 px-5 py-4 text-left transition-colors",
          "hover:bg-accent/40",
          isExpanded && "bg-accent/20",
        )}
      >
        {/* Folder icon */}
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
            isExpanded
              ? "bg-primary/12 text-primary"
              : "bg-muted text-muted-foreground",
          )}
        >
          <Folder2
            size="22"
            variant={isExpanded ? "Bulk" : "Outline"}
            color="currentColor"
          />
        </div>

        {/* Name + slug */}
        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-sm font-semibold">
            {category.name}
          </p>
          <p className="text-muted-foreground flex items-center gap-1.5 truncate font-mono text-[11px]">
            <Code1 size="11" color="currentColor" className="shrink-0" />
            {category.slug}
          </p>
        </div>

        {/* Stats pills */}
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {/* Total skills */}
          <div className="bg-primary/8 text-primary flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold">
            <HashtagSquare size="14" color="currentColor" variant="Bulk" />
            <span>{category.total_skill_count} skills</span>
          </div>

          {/* Total trainings */}
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Book1 size="14" color="currentColor" variant="Bulk" />
            <span>{category.total_training_count} trainings</span>
          </div>

          {/* Subcategory count */}
          <div className="bg-accent text-accent-foreground flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium">
            <Layer size="14" color="currentColor" variant="Bulk" />
            <span>{category.subcategory_count} sub</span>
          </div>
        </div>

        {/* Actions dropdown (stop propagation to avoid toggle) */}
        <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground h-8 w-8"
              >
                <More size="18" color="currentColor" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                Category Actions
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  onEdit({
                    id: category.id,
                    name: category.name,
                    slug: category.slug,
                    parent_id: null,
                  })
                }
                className="flex cursor-pointer items-center gap-2.5 py-2"
              >
                <Edit2
                  size="16"
                  color="currentColor"
                  className="text-muted-foreground"
                />
                <span className="text-sm font-medium">Edit Category</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  onAddSubcategory({ id: category.id, name: category.name })
                }
                className="flex cursor-pointer items-center gap-2.5 py-2"
              >
                <AddCircle
                  size="16"
                  color="currentColor"
                  className="text-primary"
                />
                <span className="text-sm font-medium">Add Subcategory</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete({
                  id: category.id,
                  name: category.name,
                  totalSubcategories: countAllDescendants(category),
                  totalSkills: category.total_skill_count,
                })}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center gap-2.5 py-2"
              >
                <Trash size="16" color="currentColor" />
                <span className="text-sm font-medium">Delete Category</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Chevron */}
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-muted-foreground shrink-0"
        >
          <ArrowDown2 size="16" color="currentColor" />
        </motion.div>
      </button>

      {/* ── Expanded Body ───────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="border-border border-t">
              {category.subcategories.length > 0 ? (
                <AnimatePresence>
                  {category.subcategories.map((sub) => (
                    <SubcategoryNode
                      key={sub.id}
                      node={sub}
                      depth={1}
                      parentId={category.id}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onAddSubcategory={onAddSubcategory}
                    />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-8">
                  <Layer
                    size="28"
                    variant="Bulk" color="currentColor"
                    className="opacity-30"
                  />
                  <p className="text-xs font-medium">No subcategories yet</p>
                </div>
              )}

              {/* Add Subcategory footer */}
              <div className="bg-accent/30 border-border flex items-center justify-center border-t px-4 py-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAddSubcategory({
                      id: category.id,
                      name: category.name,
                    })
                  }
                  className="text-primary hover:text-primary/80 flex items-center gap-1.5 text-xs font-semibold transition-colors"
                >
                  <AddCircle size="16" variant="Bulk" color="currentColor" />
                  Add Subcategory
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
