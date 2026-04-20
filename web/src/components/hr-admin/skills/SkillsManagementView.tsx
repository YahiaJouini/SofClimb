import { useNavigate } from "@tanstack/react-router"
import { Plus, Layers } from "lucide-react"

import { Button } from "@/components/ui/button"

import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import { SkillsContent } from "./SkillsContent"

import { useSkillsPageStore } from "@/store/useSkillsPageStore"

import type { SkillsFiltersType } from "@/schema/filters"

type Props = {
  search: SkillsFiltersType
}

export default function SkillsManagementView({ search }: Props) {
  const navigate = useNavigate()
  const openCreateDialog = useSkillsPageStore((s) => s.openCreateDialog)
  const setActiveCategoryId = useSkillsPageStore((s) => s.setActiveCategoryId)

  const updateSearch = (patch: Partial<SkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev) => ({
        ...prev,
        ...patch,
      }),
    })
  }

  return (
    <CategorizedResourceLayout
      sidebar={
        <CategorySidebar
          selectedSlug={search.category_slug}
          onSelect={(cat) => {
            setActiveCategoryId(cat.id)
            updateSearch({ category_slug: cat.slug, page: 1 })
          }}
        />
      }
      topbar={
        <>
          <span className="flex-1 text-sm font-semibold text-foreground tracking-tight">
            Skills Management
          </span>
          <Button
            disabled={!search.category_slug}
            onClick={openCreateDialog}
            className="shadow-sm transition-all hover:shadow-md"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Skill
          </Button>
        </>
      }
    >
      {search.category_slug ? (
        <SkillsContent
          params={search}
          onPageChange={(page) => updateSearch({ page })}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <Layers className="text-muted-foreground h-8 w-8" />
          </div>
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            No Category Selected
          </h3>
          <p className="text-muted-foreground mt-1 max-w-70 text-sm">
            Please choose a category from the sidebar to view or manage its
            associated skills.
          </p>
        </div>
      )}
    </CategorizedResourceLayout>
  )
}
