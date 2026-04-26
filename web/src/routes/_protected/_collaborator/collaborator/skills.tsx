import { collaboratorSkillsFiltersSchema } from "@/schema/filters"
import { createFileRoute } from "@tanstack/react-router"

import { useNavigate } from "@tanstack/react-router"
import { Compass, Layers, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"

import { CategorizedResourceLayout } from "@/components/global/CategorizedResourceLayout"
import CategorySidebar from "@/components/global/CategorySidebar"
import { Button } from "@/components/ui/button"

import { BrowseGrid } from "@/components/collaborator/skills/BrowseGrid"
import { MySkillsTab } from "@/components/collaborator/skills/MySkillsTab"
import CategoryBreadcrumb from "@/components/global/CategoryBreadcrumb"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import {
  useAddSkills,
  useRemoveSkills,
} from "@/hooks/query/collaborator/useCollaboratorSkills"
import type { CollaboratorSkillsFiltersType } from "@/schema/filters"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/skills",
)({
  validateSearch: (search) => collaboratorSkillsFiltersSchema.parse(search),
  component: CollaboratorSkillsPage,
})

function CollaboratorSkillsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)

  const selectedSkillsObj = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const clearSkills = useCollaboratorSkillsStore((s) => s.clear)

  const updateSearch = (patch: Partial<CollaboratorSkillsFiltersType>) => {
    navigate({
      to: ".",
      search: (prev: any) => ({ ...prev, ...patch }),
    })
  }

  const handleTabChange = (tab: CollaboratorSkillsFiltersType["tab"]) => {
    clearSkills() // clear selections on tab switch
    updateSearch({
      tab: tab,
      page: 1,
      categoryId: search.categoryId,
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
      const message =
        err instanceof Error ? err.message : "Failed to add skills."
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
      const message =
        err instanceof Error ? err.message : "Failed to remove skills."
      toast.error(message, { id: toastId })
    }
  }
  return (
    <>
      <CategorizedResourceLayout
        sidebar={
          <CategorySidebar
            selectedId={search.categoryId}
            onSelect={(cat) => updateSearch({ categoryId: cat.id, page: 1 })}
            disabled={search.tab === "my-skills"}
          />
        }
        topbar={
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant={search.tab === "my-skills" ? "default" : "ghost"}
                onClick={() => handleTabChange("my-skills")}
                className="gap-2"
              >
                <Layers className="h-4 w-4" />
                My Skills
              </Button>
              <Button
                variant={search.tab === "browse" ? "default" : "ghost"}
                onClick={() => handleTabChange("browse")}
                className="gap-2"
              >
                <Compass className="h-4 w-4" />
                Browse Library
              </Button>
            </div>

            {search.tab === "browse" &&
              Object.keys(selectedSkillsObj).length > 0 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => clearSkills()}
                    disabled={isAdding}
                  >
                    Clear All
                  </Button>
                  <Button
                    onClick={handleBulkAdd}
                    disabled={isAdding}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    {isAdding ? "Adding..." : `Add Selected`}
                  </Button>
                </div>
              )}

            {search.tab === "my-skills" &&
              Object.keys(selectedSkillsObj).length > 0 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearSkills()}
                    disabled={isRemoving}
                  >
                    Clear All
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteOpen(true)}
                    disabled={isRemoving}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    {isRemoving ? "Removing..." : `Remove Selected`}
                  </Button>
                </div>
              )}
          </div>
        }
      >
        <div className="flex min-h-0 flex-1 flex-col p-4 md:p-6">
          {search.tab === "my-skills" ? (
            <MySkillsTab
              page={search.page}
              size={search.size}
              onPageChange={(page) => updateSearch({ page })}
            />
          ) : search.categoryId ? (
            <div className="flex min-h-0 flex-1 flex-col gap-4">
              <CategoryBreadcrumb
                selectedId={search.categoryId}
                onSelect={(categoryId) => updateSearch({ categoryId })}
              />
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
        </div>
      </CategorizedResourceLayout>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        resourceName={`${Object.keys(selectedSkillsObj).length} skills`}
        title="Remove selected skills?"
        description="This will permanently delete the selected skills and their proficiencies from your profile."
        confirmText="Remove Skills"
        successMessage="Skills removed successfully"
        onConfirm={handleBulkRemove}
      />
    </>
  )
}
