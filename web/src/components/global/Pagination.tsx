import { generatePaginationNumbers } from "@/lib/paginate"

import {
  Pagination as PaginationWrapper,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

type Props = {
  page: number
  pages: number
  onPageChange: (page: number) => void
  hasNextPage: boolean
  hasPrevPage: boolean
}

export default function Pagination({
  page,
  pages,
  hasNextPage,
  hasPrevPage,
  onPageChange,
}: Props) {
  const paginationNumbers = generatePaginationNumbers(page, pages)

  const handlePageChange = (targetPage: number) => {
    if (targetPage >= 1 && targetPage <= pages && targetPage !== page) {
      onPageChange(targetPage)
    }
  }

  if (pages <= 1) return null

  return (
    <div className="flex justify-center">
      <PaginationWrapper>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              text="Previous"
              onClick={() => handlePageChange(page - 1)}
              className={
                !hasPrevPage
                  ? "pointer-events-none opacity-50"
                  : "hover:bg-muted cursor-pointer rounded-lg"
              }
            />
          </PaginationItem>

          {paginationNumbers.map((pageNumber, index) => (
            <PaginationItem key={`${pageNumber}-${index}`}>
              {pageNumber === "..." ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  onClick={() => handlePageChange(pageNumber as number)}
                  isActive={pageNumber === page}
                  className={
                    pageNumber === page
                      ? "pointer-events-none rounded-lg shadow-sm"
                      : "hover:bg-muted cursor-pointer rounded-lg"
                  }
                >
                  {pageNumber}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              text="Next"
              onClick={() => handlePageChange(page + 1)}
              className={
                !hasNextPage
                  ? "pointer-events-none opacity-50"
                  : "hover:bg-muted cursor-pointer rounded-lg"
              }
            />
          </PaginationItem>
        </PaginationContent>
      </PaginationWrapper>
    </div>
  )
}
