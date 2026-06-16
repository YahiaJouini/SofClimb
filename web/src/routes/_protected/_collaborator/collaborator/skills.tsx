import { collaboratorSkillsFiltersSchema } from "@/schema/filters"
import { createFileRoute } from "@tanstack/react-router"
import { useNavigate } from "@tanstack/react-router"
import { Discover, Layer, Magicpen, MessageQuestion } from "iconsax-react"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { Button } from "@/components/ui/button"

import { BrowseGrid } from "@/components/collaborator/skills/BrowseGrid"
import { MySkillsTab } from "@/components/collaborator/skills/MySkillsTab"
import { RecommendationsTab } from "@/components/collaborator/skills/RecommendationsTab"
import { RequestedSkillsTab } from "@/components/collaborator/skills/RequestedSkillsTab"
import CategoryBreadcrumb from "@/components/global/CategoryBreadcrumb"
import type { CollaboratorSkillsFiltersType } from "@/schema/filters"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/skills",
)({
  staticData: { title: "Skill Matrix" },
  validateSearch: (search) => collaboratorSkillsFiltersSchema.parse(search),
  component: CollaboratorSkillsPage,
})

function CollaboratorSkillsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const clearSkills = useCollaboratorSkillsStore((s) => s.clear)

  const isRecommendationsTab = search.tab === "recommendations"
  const isRequestedTab = search.tab === "requested"
  const sidebarDisabled = isRecommendationsTab || isRequestedTab

  const updateSearch = (patch: Partial<CollaboratorSkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev: any) => ({ ...prev, ...patch }),
    })
  }

  const handleTabChange = (tab: CollaboratorSkillsFiltersType["tab"]) => {
    clearSkills()
    updateSearch({
      tab: tab,
      page: 1,
      size: tab === "my-skills" || tab === "requested" ? 10 : 20,
      categoryId: tab === "browse" ? search.categoryId : null,
      requestStatus: tab === "requested" ? search.requestStatus : null,
    })
  }

  return (
    <CategorizedResourceLayout
      sidebar={
        <CategorySidebar
          selectedId={search.categoryId}
          onSelect={(cat) =>
            updateSearch({ categoryId: cat !== null ? cat.id : null, page: 1 })
          }
          disabled={sidebarDisabled}
          showCount={search.tab === "browse"}
        />
      }
      topbar={
        <div className="flex w-full items-center justify-between">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            <Button
              variant={search.tab === "my-skills" ? "default" : "ghost"}
              onClick={() => handleTabChange("my-skills")}
              className="shrink-0 gap-2"
            >
              <Layer size="18" variant="Outline" color="currentColor" />
              My Skills
            </Button>
            <Button
              variant={search.tab === "browse" ? "default" : "ghost"}
              onClick={() => handleTabChange("browse")}
              className="shrink-0 gap-2"
            >
              <Discover size="18" variant="Outline" color="currentColor" />
              Browse Library
            </Button>
            <Button
              variant={isRecommendationsTab ? "default" : "ghost"}
              onClick={() => handleTabChange("recommendations")}
              className="shrink-0 gap-2"
            >
              <Magicpen size="18" variant="Outline" color="currentColor" />
              AI Recommendations
            </Button>
            <Button
              variant={isRequestedTab ? "default" : "ghost"}
              onClick={() => handleTabChange("requested")}
              className="shrink-0 gap-2"
            >
              <MessageQuestion
                size="18"
                variant="Outline"
                color="currentColor"
              />
              Requested Skills
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex h-full flex-1 flex-col gap-4">
        {/* Externalized Breadcrumb */}
        {search.categoryId && !sidebarDisabled && (
          <div className="shrink-0">
            <CategoryBreadcrumb
              selectedId={search.categoryId}
              onSelect={(categoryId) => updateSearch({ categoryId })}
            />
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col">
          {search.tab === "my-skills" ? (
            <MySkillsTab
              categoryId={search.categoryId}
              page={search.page}
              size={search.size}
              search={search.search}
              onPageChange={(page) => updateSearch({ page })}
              onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
              onSearchChange={(value) =>
                updateSearch({ search: value, page: 1 })
              }
            />
          ) : isRequestedTab ? (
            <RequestedSkillsTab
              page={search.page}
              size={search.size}
              search={search.search}
              requestStatus={search.requestStatus}
              onPageChange={(page) => updateSearch({ page })}
              onPageSizeChange={(size) => updateSearch({ size, page: 1 })}
              onSearchChange={(value) =>
                updateSearch({ search: value, page: 1 })
              }
              onRequestStatusChange={(requestStatus) =>
                updateSearch({ requestStatus, page: 1 })
              }
            />
          ) : isRecommendationsTab ? (
            <RecommendationsTab />
          ) : search.categoryId ? (
            <BrowseGrid
              params={search}
              onPageChange={(page) => updateSearch({ page })}
              onSearchChange={(value) =>
                updateSearch({ search: value, page: 1 })
              }
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="bg-secondary/60 border-border text-muted-foreground/60 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-sm">
                <Layer size="32" variant="Bulk" color="currentColor" />
              </div>
              <h3 className="text-foreground text-lg font-semibold tracking-tight">
                Select a Category
              </h3>
              <p className="text-muted-foreground mt-1 max-w-70 text-sm">
                Choose a category from the sidebar to browse available skills.
              </p>
            </div>
          )}
        </div>
      </div>
    </CategorizedResourceLayout>
  )
}
