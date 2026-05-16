import { InfoCircle, ArchiveBook } from "iconsax-react"
import { toast } from "react-hot-toast"

import { DataTableLoader } from "@/components/global/DataTableLoader"
import { CatalogCard } from "./CatalogCard"
import { SearchInput } from "@/components/global/SearchInput"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useCatalogBrowse } from "@/hooks/query/collaborator/useTrainingCatalog"
import { useEnrollInTraining } from "@/hooks/mutations/collaborator/useTrainingCatalogMutations"
import { TABLE_PAGE_SIZE_OPTIONS, TRAINING_TYPE_LABELS } from "@/config/constants"
import { buildPageNumbers } from "@/lib/pagination"

type Props = {
  page: number
  size: number
  categoryId: number | null
  search: string | null
  trainingType: string | null
  openNow: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onSearchChange: (value: string | null) => void
  onTrainingTypeChange: (value: string | null) => void
  onOpenNowChange: (value: boolean) => void
}

const TRAINING_TYPE_FILTERS: Array<{ value: string | null; label: string }> = [
  { value: null, label: "All Types" },
  { value: "INTERNAL", label: TRAINING_TYPE_LABELS.INTERNAL },
  { value: "EXTERNAL", label: TRAINING_TYPE_LABELS.EXTERNAL },
]

export function CatalogBrowseContent({
  page,
  size,
  categoryId,
  search,
  trainingType,
  openNow,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onTrainingTypeChange,
  onOpenNowChange,
}: Props) {
  const { data, isFetching, isError } = useCatalogBrowse({
    page,
    size,
    category_id: categoryId,
    search,
    training_type: trainingType,
    open_now: openNow,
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

  const pageNumbers = data?.pages ? buildPageNumbers(page, data.pages) : []

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* Toolbar: search, training type, open now toggle, page size */
      /* Always visible — never inside early-return blocks */}
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onSearchChange={onSearchChange}
          placeholder="Search trainings..."
        />
        <Select
          value={trainingType ?? "ALL"}
          onValueChange={(val) =>
            onTrainingTypeChange(val === "ALL" ? null : val)
          }
        >
          <SelectTrigger className="h-9 w-40 text-sm">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            {TRAINING_TYPE_FILTERS.map((f) => (
              <SelectItem
                key={f.value ?? "ALL"}
                value={f.value ?? "ALL"}
              >
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Switch
            id="open-now"
            checked={openNow}
            onCheckedChange={onOpenNowChange}
          />
          <Label htmlFor="open-now" className="text-foreground cursor-pointer text-sm font-medium">
            Open Now
          </Label>
        </div>
        <Select
          value={String(size)}
          onValueChange={(val) => onPageSizeChange(Number(val))}
        >
          <SelectTrigger className="h-9 w-28 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TABLE_PAGE_SIZE_OPTIONS.map((s) => (
              <SelectItem key={s} value={String(s)}>
                {s} / page
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
          <InfoCircle size="24" variant="Outline" color="currentColor" />
          <span className="text-sm font-medium">
            Failed to load training catalog.
          </span>
        </div>
      ) : isFetching ? (
        <DataTableLoader rowCount={size} />
      ) : !data?.items || data.items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-2xl">
            <ArchiveBook
              size="28"
              variant="Outline" color="currentColor"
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
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((item) => (
            <CatalogCard
              key={item.id}
              item={item}
              onEnroll={handleEnroll}
              enrolling={enrolling}
            />
          ))}
        </div>
      )}

      {data && data.pages > 1 && (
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
