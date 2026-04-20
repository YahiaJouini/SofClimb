import { useNavigate } from "@tanstack/react-router"
import { Layers } from "lucide-react"

import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "@/components/hr-admin/CategorizedResourceLayout"
import { SkillsGrid } from "./SkillsGrid"

import type { SkillsFiltersType } from "@/schema/filters"

type Props = {
  search: SkillsFiltersType
}

export default function CollaboratorSkillsView({ search }: Props) {
  const navigate = useNavigate()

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
      headerTitle="My Skills"
      sidebar={
        <CategorySidebar
          selectedSlug={search.category_slug}
          onSelect={(cat) => {
            updateSearch({ category_slug: cat.slug, page: 1 })
          }}
        />
      }
    >
      {search.category_slug ? (
        <SkillsGrid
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
            Choose a category from the sidebar to browse and add skills to your
            profile.
          </p>
        </div>
      )}
    </CategorizedResourceLayout>
  )
}
