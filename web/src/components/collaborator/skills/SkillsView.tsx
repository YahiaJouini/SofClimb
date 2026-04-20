import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { Layers, Compass, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import CategorySidebar from "@/components/global/CategorySidebar"
import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import { BrowseGrid } from "./BrowseGrid"
import { MySkillsTab } from "./MySkillsTab"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useAddSkills, useRemoveSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import type { CollaboratorSkillsFiltersType } from "@/schema/filters"

type Props = {
  search: CollaboratorSkillsFiltersType
}

export default function SkillsView({ search }: Props) {
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)

  const selectedSkillsObj = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const clearSkills = useCollaboratorSkillsStore((s) => s.clear)

  const updateSearch = (patch: Partial<CollaboratorSkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, ...patch }),
    })
  }

  const handleTabChange = (tab: string) => {
    clearSkills() // clear selections on tab switch
    updateSearch({
      tab: tab as CollaboratorSkillsFiltersType["tab"],
      page: 1,
      category_slug: search.category_slug,
    })
  }

  const { mutateAsync: addSkills, isPending: isAdding } = useAddSkills()
  const { mutateAsync: removeSkills, isPending: isRemoving } = useRemoveSkills()

  const handleBulkAdd = async () => {
    const selectedItems = Object.values(selectedSkillsObj)
    if (selectedItems.length === 0) return

    const toastId = toast.loading("Adding skills...")
    try {
      const payload = selectedItems.map((s) => ({
        skill_id: s.id,
        proficiency_level: s.proficiency,
      }))
      
      await addSkills({ skills: payload })
      toast.success(`${selectedItems.length} skill(s) added to your profile!`, {
        id: toastId,
      })
      clearSkills()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to add skills."
      toast.error(message, { id: toastId })
    }
  }

  const handleBulkRemove = async () => {
    const ids = Object.values(selectedSkillsObj).map((s) => s.id)
    if (ids.length === 0) return

    const toastId = toast.loading(`Removing ${ids.length} skills...`)
    try {
      await removeSkills({ skill_ids: ids })
      toast.success("Skills removed successfully!", { id: toastId })
      clearSkills()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to remove skills."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <>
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
                  "flex items-center gap-2 rounded-md px-5 py-1.5 text-sm font-semibold transition-all shadow-sm",
                  search.tab === "my-skills"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Layers className="h-4 w-4" />
                My Skills
              </button>
              <button
                onClick={() => handleTabChange("browse")}
                className={cn(
                  "flex items-center gap-2 rounded-md px-5 py-1.5 text-sm font-semibold transition-all shadow-sm",
                  search.tab === "browse"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Compass className="h-4 w-4" />
                Browse Library
              </button>
            </div>
            
            {search.tab === "browse" && Object.keys(selectedSkillsObj).length > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clearSkills()}
                  disabled={isAdding}
                  className="shrink-0 rounded-md text-muted-foreground hover:text-foreground"
                >
                  Clear All
                </Button>
                <Button
                  size="sm"
                  onClick={handleBulkAdd}
                  disabled={isAdding}
                  className="shrink-0 rounded-md shadow-sm whitespace-nowrap flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  {isAdding ? "Adding..." : `Add Selected`}
                </Button>
              </div>
            )}

            {search.tab === "my-skills" && Object.keys(selectedSkillsObj).length > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => clearSkills()}
                  disabled={isRemoving}
                  className="shrink-0 rounded-md text-muted-foreground hover:text-foreground"
                >
                  Clear All
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteOpen(true)}
                  disabled={isRemoving}
                  className="shrink-0 rounded-md shadow-sm whitespace-nowrap flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  {isRemoving ? "Removing..." : `Remove Selected`}
                </Button>
              </div>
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
              onPageChange={(page) => updateSearch({ page })}
            />
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-xl border border-zinc-200 shadow-sm">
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

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Remove ${Object.keys(selectedSkillsObj).length} Skill(s)?`}
        description="This will permanently delete the selected skills and their proficiencies from your profile."
        confirmText="Remove Skills"
        onConfirm={handleBulkRemove}
      />
    </>
  )
}
