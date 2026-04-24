import { useMemo, useState } from "react"
import { AlertCircle, Inbox, Plus } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { Button } from "@/components/ui/button"
import { ProjectDialog } from "./ProjectDialog"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { getProjectColumns } from "./columns"

import { useProjects } from "@/hooks/query/hr/useProjects"
import { useCreateProject, useUpdateProject, useArchiveProject } from "@/hooks/mutations/hr/useProjectMutations"
import { toast } from "sonner"
import type { ProjectCreate, Project, ProjectUpdate } from "@/types/hr/project"

import type { FiltersType } from "@/schema/filters"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function ProjectsDataTable({ search, onSearchChange }: Props) {
  const [showCreate, setShowCreate] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [archiveId, setArchiveId] = useState<string | null>(null)

  const { data, isLoading, isError } = useProjects(search)
  const { mutateAsync: createProject } = useCreateProject()
  const { mutateAsync: updateProject } = useUpdateProject()
  const { mutateAsync: archiveProject } = useArchiveProject()

  const handleCreate = async (payload: ProjectCreate) => {
    try {
      await createProject(payload)
    } catch (err: any) {
      throw err
    }
  }

  const handleUpdate = async (payload: ProjectCreate) => {
    if (!editingProject) return
    try {
      await updateProject({ id: editingProject.id, payload: payload as ProjectUpdate })
    } catch (err: any) {
      throw err
    }
  }

  const handleArchive = async () => {
    if (!archiveId) return
    const toastId = toast.loading("Archiving project…")
    try {
      await archiveProject(archiveId as any)
      toast.success("Project archived!", { id: toastId })
      setArchiveId(null)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to archive project", {
        id: toastId,
      })
      throw err
    }
  }

  const columns = useMemo(
    () => getProjectColumns(setEditingProject, setArchiveId),
    [],
  )

  if (isLoading)
    return (
      <div className="flex-1 overflow-hidden">
        <DataTableLoader rowCount={search.size} />
      </div>
    )

  if (isError)
    return (
      <div className="text-destructive flex flex-1 flex-col items-center justify-center gap-2">
        <AlertCircle className="h-6 w-6" />
        <span className="text-sm font-medium">Failed to load projects.</span>
      </div>
    )

  const projects = data?.items ?? []
  
  if (projects.length === 0 && !search.search)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
          <Inbox className="text-muted-foreground h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            No projects yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Create your first internal project to start defining staffing roles.
          </p>
          <Button 
            onClick={() => setShowCreate(true)} 
            className="mt-4 shadow-sm transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98] gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Your First Project
          </Button>
        </div>

        {showCreate && (
          <ProjectDialog
            key="create-project-empty"
            open={showCreate}
            onOpenChange={setShowCreate}
            onCreate={handleCreate}
            mode="create"
          />
        )}
      </div>
    )

  return (
    <div className="flex flex-col gap-4 flex-1 overflow-hidden">
      <div className="flex items-center justify-end">
        <Button 
          onClick={() => setShowCreate(true)}
          className="shadow-sm transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98] gap-2"
        >
          <Plus className="h-4 w-4" />
          Create New Project
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">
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
          enableRowSelection={false}
        />
      </div>

      {showCreate && (
        <ProjectDialog
          key="create-project-list"
          open={showCreate}
          onOpenChange={setShowCreate}
          onCreate={handleCreate}
          mode="create"
        />
      )}

      {editingProject && (
        <ProjectDialog
          key={`edit-project-${editingProject.id}`}
          open={!!editingProject}
          onOpenChange={(open) => !open && setEditingProject(null)}
          onUpdate={handleUpdate}
          mode="update"
          defaultValues={editingProject}
        />
      )}

      <ConfirmDialog
        open={!!archiveId}
        onOpenChange={(open) => !open && setArchiveId(null)}
        title="Archive Project"
        description="Are you sure you want to archive this project? This will cancel all its active roles."
        onConfirm={handleArchive}
        confirmText="Archive Project"
      />
    </div>
  )
}
