import { useState, useEffect } from "react"
import {
  Danger,
  FolderOpen,
} from "iconsax-react"

import { SearchInput } from "@/components/global/SearchInput"
import Pagination from "@/components/global/Pagination"
import { CategoryCard } from "./CategoryCard"
import { CategoryCardSkeleton } from "./CategoryCardSkeleton"

import { useTMCategoryTree } from "@/hooks/query/talent-manager/useCategories"
import type { FiltersType } from "@/schema/filters"
import { TABLE_PAGE_SIZE_OPTIONS } from "@/config/constants"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// ─── Types ──────────────────────────────────────────────────────────

type Props = {
  params: FiltersType
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (search: string | null) => void
  onEdit: (category: {
    id: number
    name: string
    slug: string
    parent_id: number | null
  }) => void
  onDelete: (category: { id: number; name: string; totalSubcategories: number; totalSkills: number }) => void
  onAddSubcategory: (parent: { id: number; name: string }) => void
}

// ─── Component ──────────────────────────────────────────────────────

export function CategoriesContent({
  params,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onEdit,
  onDelete,
  onAddSubcategory,
}: Props) {
  const { data, isFetching, isError } = useTMCategoryTree(params)
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set())

  const isSearchActive = !!params.search && params.search.trim().length > 0

  // Auto-expand all parent cards when search results arrive (not while loading)
  useEffect(() => {
    if (isSearchActive && data?.items && !isFetching) {
      setExpandedIds(new Set(data.items.map((c) => c.id)))
    } else if (!isSearchActive && !isFetching) {
      setExpandedIds(new Set())
    }
  }, [isSearchActive, data?.items, isFetching])

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const items = data?.items ?? []
  const page = data?.page ?? 1
  const pages = data?.pages ?? 0
  const total = data?.total ?? 0
  const pageSize = data?.size ?? params.size

  // Show skeletons during any fetch (initial load OR search transitions)
  const showSkeletons = isFetching

  // ── Error state ────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <Danger size="24" variant="Bulk" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load categories.
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* ── Toolbar ────────────────────────────────────────────── */}
      <div className="mb-6 flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={params.search}
            onSearchChange={onSearchChange}
            placeholder="Search categories..."
          />
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <span className="text-muted-foreground text-xs tabular-nums">
            {total} {total === 1 ? "category" : "categories"}
          </span>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-xs">Per page</span>
            <Select
              value={String(pageSize)}
              onValueChange={(val) => onPageSizeChange(Number(val))}
              disabled={isFetching}
            >
              <SelectTrigger className="h-7 w-[65px] text-xs">
                <SelectValue placeholder={pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem
                    key={size}
                    value={String(size)}
                    className="text-xs"
                  >
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ── Card Grid ──────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        {showSkeletons ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CategoryCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="flex flex-col gap-3">
            {items.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                isExpanded={expandedIds.has(category.id)}
                onToggle={() => toggleExpand(category.id)}
                onEdit={onEdit}
                onDelete={onDelete}
                onAddSubcategory={onAddSubcategory}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20">
            <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
              <FolderOpen
                size="28"
                variant="Bulk" color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <div className="text-center">
              <p className="text-foreground text-sm font-semibold">
                {isSearchActive
                  ? "No categories match your search"
                  : "No categories yet"}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {isSearchActive
                  ? "Try adjusting your search terms."
                  : "Create the first category to get started."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Pagination ─────────────────────────────────────────── */}
      {pages > 1 && (
        <div className="shrink-0 pt-4">
          <Pagination
            page={page}
            pages={pages}
            onPageChange={onPageChange}
            hasNextPage={page < pages}
            hasPrevPage={page > 1}
          />
        </div>
      )}
    </div>
  )
}
