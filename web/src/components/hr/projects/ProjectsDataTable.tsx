import { useMemo, useState } from "react"
import { AlertCircle, Inbox, Plus } from "lucide-react"

import { DataTable } from "@/components/ui/data-table"
import { DataTableLoader } from "@/components/global/DataTableLoader"
import { Button } from "@/components/ui/button"
import { ProjectDialog } from "./ProjectDialog"
import { projectColumns } from "./columns"

import { useProjects } from "@/hooks/query/hr/useProjects"
import { useCreateProject } from "@/hooks/mutations/hr/useProjectMutations"
import { toast } from "sonner"
import type { ProjectCreate } from "@/types/hr/project"

import type { FiltersType } from "@/schema/filters"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function ProjectsDataTable({ search, onSearchChange }: Props) {
  const [showCreate, setShowCreate] = useState(false)

  const { data, isLoading, isError } = useProjects(search)
  const { mutateAsync: createProject } = useCreateProject()

  const handleCreate = async (payload: ProjectCreate) => {
    const toastId = toast.loading("Creating project…")
    try {
      await createProject(payload)
      toast.success("Project created!", { id: toastId })
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to create project", {
        id: toastId,
      })
      throw err
    }
  }

  const columns = useMemo(() => projectColumns, [])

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
            Create your first internal project to start defining staffing needs.
          </p>
          <Button onClick={() => setShowCreate(true)} className="mt-4">
            <Plus className="mr-2 h-4 w-4" />
            Create Project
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
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Project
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
    </div>
  )
}
