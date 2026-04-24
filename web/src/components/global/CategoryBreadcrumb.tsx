import React from "react"
import { useCategories } from "@/hooks/query/useCategory"
import type { CategoryTree } from "@/types/category"
import { findPathToNode } from "@/lib/category"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

type Props = {
  selectedId: number | null
  onSelect?: (item: CategoryTree["id"]) => void
}

export default function CategoryBreadcrumb({ selectedId, onSelect }: Props) {
  const { data: items, isLoading } = useCategories({ count: true })

  if (isLoading || !items || !selectedId) {
    return null
  }

  const path = findPathToNode(items, selectedId)

  if (!path || path.length === 0) {
    return null
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {path.map((item, index) => {
          const isLast = index === path.length - 1

          return (
            <React.Fragment key={item.id}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{item.name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <button
                      onClick={() => onSelect?.(item.id)}
                      disabled={!onSelect}
                      className={
                        onSelect ? "cursor-pointer" : "pointer-events-none"
                      }
                    >
                      {item.name}
                    </button>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
