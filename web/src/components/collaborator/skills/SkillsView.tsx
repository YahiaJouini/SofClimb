import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Layers } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import { BrowseGrid } from "./BrowseGrid"
import { MySkillsTab } from "./MySkillsTab"

import { useAddSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"
import type { CollaboratorSkillsFiltersType } from "@/schema/filters"

type Props = {
  search: CollaboratorSkillsFiltersType
}

export default function SkillsView({ search }: Props) {
  const navigate = useNavigate()

  const [selectedSkills, setSelectedSkills] = useState<number[]>([])

  const updateSearch = (patch: Partial<CollaboratorSkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, ...patch }),
    })
  }

  const handleTabChange = (tab: string) => {
    setSelectedSkills([]) // clear selections on tab switch
    updateSearch({
      tab: tab as CollaboratorSkillsFiltersType["tab"],
      page: 1,
      category_slug: search.category_slug,
    })
  }

  const handleRemoveSelection = (id: number) => {
    setSelectedSkills((prev) => prev.filter((s) => s !== id))
  }

  const handleClearSelection = () => {
    setSelectedSkills([])
  }

  const { mutateAsync: addSkills, isPending } = useAddSkills()

  const handleSubmit = async () => {
    if (selectedSkills.length === 0) return

    const toastId = toast.loading("Adding skills...")
    try {
      await addSkills({ skill_ids: selectedSkills })
      toast.success(`${selectedSkills.length} skill(s) added to your profile!`, {
        id: toastId,
      })
      handleClearSelection()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to add skills."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <CategorizedResourceLayout
      sidebar={
        <CategorySidebar
          selectedSlug={search.category_slug}
          onSelect={(cat) =>
            updateSearch({ category_slug: cat.slug, page: 1 })
          }
        />
      }
      topbar={
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleTabChange("my-skills")}
              className={cn(
                "rounded-full px-5 py-1.5 text-sm font-semibold transition-all shadow-sm",
                search.tab === "my-skills"
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              My Skills
            </button>
            <button
              onClick={() => handleTabChange("browse")}
              className={cn(
                "rounded-full px-5 py-1.5 text-sm font-semibold transition-all shadow-sm",
                search.tab === "browse"
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              Browse Library
            </button>
          </div>
          
          {search.tab === "browse" && selectedSkills.length > 0 && (
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={isPending}
              className="shrink-0 shadow-sm whitespace-nowrap"
            >
              {isPending ? "Adding..." : `Add Selected`}
            </Button>
          )}
        </div>
      }
    >
      {search.tab === "my-skills" ? (
        <MySkillsTab />
      ) : search.category_slug ? (
        <div className="flex flex-col h-full overflow-hidden relative">
          <BrowseGrid
            params={search}
            selected_skills={selectedSkills}
            onPageChange={(page) => updateSearch({ page })}
            onToggleSkill={(id) => {
              const exists = selectedSkills.includes(id)
              setSelectedSkills(
                exists
                  ? selectedSkills.filter((s) => s !== id)
                  : [...selectedSkills, id],
              )
            }}
            onRemoveSelection={handleRemoveSelection}
            onClearSelection={handleClearSelection}
          />
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <Layers className="text-muted-foreground h-8 w-8" />
          </div>
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            Select a Category
          </h3>
          <p className="text-muted-foreground mt-1 max-w-70 text-sm">
            Choose a category from the sidebar to browse available skills.
          </p>
        </div>
      )}
    </CategorizedResourceLayout>
  )
}
