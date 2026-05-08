import { InfoCircle, ArchiveBook } from "iconsax-react"
import { toast } from "react-hot-toast"

import { DataTableLoader } from "@/components/global/DataTableLoader"
import { CatalogCard } from "./CatalogCard"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

import { useCatalogBrowse } from "@/hooks/query/collaborator/useTrainingCatalog"
import { useEnrollInTraining } from "@/hooks/mutations/collaborator/useTrainingCatalogMutations"
import { buildPageNumbers } from "@/lib/pagination"

type Props = {
  page: number
  size: number
  categoryId: number | null
  search: string | null
  trainingType: string | null
  onPageChange: (page: number) => void
}

export function CatalogBrowseContent({
  page,
  size,
  categoryId,
  search,
  trainingType,
  onPageChange,
}: Props) {
  const { data, isFetching, isError } = useCatalogBrowse({
    page,
    size,
    category_id: categoryId,
    search,
    training_type: trainingType,
  })

  const { mutateAsync: enrollMut, isPending: enrolling } =
    useEnrollInTraining()

  const handleEnroll = async (catalogId: string) => {
    const toastId = toast.loading("Enrolling…")
    try {
      await enrollMut(catalogId)
      toast.success("Successfully enrolled!", { id: toastId })
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to enroll.", {
        id: toastId,
      })
    }
  }

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <InfoCircle size="24" variant="Outline" color="currentColor" />
        <span className="text-sm font-medium">
          Failed to load training catalog.
        </span>
      </div>
    )

  if (!data?.items || data.items.length === 0)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
          <ArchiveBook
            size="28"
            variant="Outline"
            color="currentColor"
            className="text-muted-foreground"
          />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No trainings available
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {categoryId
              ? "No published trainings in this category."
              : "Select a category to browse trainings."}
          </p>
        </div>
      </div>
    )

  const pageNumbers = buildPageNumbers(page, data.pages)

  return (
    <div className="flex flex-1 flex-col gap-4">
        {isFetching ? <DataTableLoader rowCount={size} /> : 
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.items.map((item) => (
          <CatalogCard
            key={item.id}
            item={item}
            onEnroll={handleEnroll}
            enrolling={enrolling}
          />
        ))}
      </div>}

      {data.pages > 1 && (
        <div className="flex justify-center py-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => page > 1 && onPageChange(page - 1)}
                  aria-disabled={page <= 1}
                  className={
                    page <= 1
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {pageNumbers.map((p, i) =>
                p === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${i}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={p}>
                    <PaginationLink
                      isActive={p === page}
                      onClick={() => onPageChange(p as number)}
                      className="cursor-pointer"
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    page < data.pages && onPageChange(page + 1)
                  }
                  aria-disabled={page >= data.pages}
                  className={
                    page >= data.pages
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  )
}
