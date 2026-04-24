import { AlertCircle, Inbox, Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { getProjectColumns } from "./columns"
import { ProjectDialog } from "./ProjectDialog"

import {
  useArchiveProject,
  useCreateProject,
  useUpdateProject,
} from "@/hooks/mutations/hr/useProjectMutations"
import { useProjects } from "@/hooks/query/hr/useProjects"
import type { Project } from "@/types/hr/project"
import type { FiltersType } from "@/schema/filters"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function ProjectsContent({ search, onSearchChange }: Props) {
  // --- State ---
  const [isCreating, setIsCreating] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [archiveId, setArchiveId] = useState<Project["id"] | null>(null)

  // --- Queries & Mutations ---
  const { data, isLoading, isError } = useProjects(search)
  const { mutateAsync: createProject } = useCreateProject()
  const { mutateAsync: updateProject } = useUpdateProject()
  const { mutateAsync: archiveProject } = useArchiveProject()

  // --- Handlers ---
  const handleArchive = async () => {
    if (!archiveId) return
    await toast.promise(archiveProject(archiveId), {
      loading: "Archiving project...",
      success: "Project archived!",
      error: (err) => err?.response?.data?.message ?? "Failed to archive",
    })
    setArchiveId(null)
  }

  const columns = useMemo(
    () => getProjectColumns(setEditingProject, setArchiveId),
    [],
  )

  const projects = data?.items ?? []
  const isEmpty = projects.length === 0 && !search.search

  return (
    <div className="h-content-area flex flex-col">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Strategy & Projects
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Design organizational structures, manage lifecycles, and architect
            precise roles for strategic initiatives.
          </p>
        </div>

        {(!isEmpty || isLoading || isError) && (
          <Button
            onClick={() => setIsCreating(true)}
            className="shrink-0 gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Project
          </Button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="border-border bg-card flex flex-1 flex-col overflow-hidden rounded-xl border shadow-sm">
        {isLoading ? (
          <div className="flex flex-1 overflow-hidden">
            <DataTableLoader rowCount={search.size} />
          </div>
        ) : isError ? (
          <div className="flex h-105 flex-col items-center justify-center gap-3">
            <div className="bg-destructive/10 rounded-full p-3">
              <AlertCircle className="text-destructive h-6 w-6" />
            </div>
            <p className="text-sm font-semibold">Failed to load projects.</p>
            <p className="text-muted-foreground text-xs">
              Please try refreshing or adjust your filters.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden p-4 sm:p-5">
            {isEmpty ? (
              <EmptyState onCreate={() => setIsCreating(true)} />
            ) : (
              <DataTable
                columns={columns}
                data={projects}
                total={data?.total ?? 0}
                page={search.page}
                pageSize={search.size}
                pages={data?.pages ?? 0}
                onPageChange={(page) => onSearchChange({ page })}
                searchColumn="name"
                searchPlaceholder="Search projects..."
              />
            )}
          </div>
        )}
      </div>

      <ProjectDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        mode="create"
        onCreate={createProject}
      />

      {editingProject && (
        <ProjectDialog
          key={editingProject.id}
          open={!!editingProject}
          onOpenChange={(open) => !open && setEditingProject(null)}
          mode="update"
          defaultValues={editingProject}
          onUpdate={(payload) =>
            updateProject({ id: editingProject.id, payload })
          }
        />
      )}

      <ConfirmDialog
        open={!!archiveId}
        onOpenChange={(open) => !open && setArchiveId(null)}
        title="Archive Project"
        description="Are you sure? This will cancel all active roles associated with it."
        onConfirm={handleArchive}
      />
    </div>
  )
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="border-border bg-muted/10 flex h-full min-h-90 flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center">
      <div className="bg-muted mb-5 rounded-full p-4">
        <Inbox className="text-muted-foreground h-8 w-8" />
      </div>
      <h3 className="text-foreground text-lg font-semibold tracking-tight">
        No projects found
      </h3>
      <p className="text-muted-foreground mt-1 mb-6 max-w-sm text-sm leading-relaxed">
        Get started by creating your first project to manage roles and staffing.
      </p>
      <Button onClick={onCreate} className="gap-2">
        <Plus className="h-4 w-4" />
        Create Your First Project
      </Button>
    </div>
  )
}
