import type { Paginated } from "@/types/global"

export function getPaginatedData<T>(
  data: T[],
  page: number,
  size = 4,
): Paginated<T> {
  const currentPage = Math.max(1, page)
  const startIndex = (currentPage - 1) * size
  const endIndex = startIndex + size

  const items = data.slice(startIndex, endIndex)
  const pages = Math.ceil(data.length / size)

  return {
    items,
    total: data.length,
    page: currentPage,
    size,
    pages,
  }
}

export function generatePaginationNumbers(
  currentPage: number,
  totalPages: number,
): (number | "...")[] {
  const delta = 2
  const range: (number | "...")[] = []

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      range.push(i)
    }
  } else {
    range.push(1)

    if (currentPage > 4) {
      range.push("...")
    }

    const start = Math.max(2, currentPage - delta)
    const end = Math.min(totalPages - 1, currentPage + delta)

    for (let i = start; i <= end; i++) {
      range.push(i)
    }

    if (currentPage < totalPages - 3) {
      range.push("...")
    }

    if (totalPages > 1) {
      range.push(totalPages)
    }
  }

  return range
}
