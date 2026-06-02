import { PageHeader } from "@/components/global/PageHeader"
import { AlertCircle, Briefcase, Inbox, Plus } from "lucide-react"
import { useMemo, useState } from "react"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { SearchInput } from "@/components/global/SearchInput"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/ui/data-table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getProjectColumns } from "./columns"
import { ProjectDialog } from "./ProjectDialog"

import {
    useArchiveProject,
    useCreateProject,
    useDeleteProject,
    useUpdateProject,
} from "@/hooks/mutations/talent-manager/useProjectMutations"
import { useProjects } from "@/hooks/query/talent-manager/useProjects"
import type { FiltersType } from "@/schema/filters"
import type { Project } from "@/types/project"

type Props = {
  search: FiltersType
  onSearchChange: (patch: Partial<FiltersType>) => void
}

export function ProjectsContent({ search, onSearchChange }: Props) {
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active")
  const [isCreating, setIsCreating] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [archiveId, setArchiveId] = useState<Project["id"] | null>(null)
  const [deleteId, setDeleteId] = useState<Project["id"] | null>(null)

  const statusFilter = activeTab === "archived" ? "ARCHIVED" : null

  const { data, isFetching, isError } = useProjects({ ...search, status: statusFilter })
  const { mutateAsync: createProject } = useCreateProject()
  const { mutateAsync: updateProject } = useUpdateProject()
  const { mutateAsync: archiveProject } = useArchiveProject()
  const { mutateAsync: deleteProjectMut } = useDeleteProject()

  const columns = useMemo(
    () =>
      getProjectColumns(
        activeTab === "active" ? setEditingProject : undefined,
        activeTab === "active" ? setArchiveId : undefined,
        activeTab === "archived" ? setDeleteId : undefined,
      ),
    [activeTab],
  )

  const projects = data?.items ?? []

  return (
    <div className="min-h-content-area flex flex-col">
      <PageHeader
        title="Strategy & Projects"
        description="Design organizational structures, manage lifecycles, and architect precise roles for strategic initiatives."
        icon={Briefcase}
        actions={
          (!isError && activeTab === "active") && (
            <Button
              onClick={() => setIsCreating(true)}
              className="shrink-0 gap-2"
              disabled={isFetching}
            >
              <Plus className="h-4 w-4" />
              Create Project
            </Button>
          )
        }
      />

      {/* Tab selector */}
      <div className="mb-4 px-1">
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as "active" | "archived"); onSearchChange({ page: 1 }) }}>
          <TabsList>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="archived">Archived</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Main Content Area */}
      <>
        {isError ? (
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
          <div className="flex-1 overflow-auto">
            <DataTable
              columns={columns}
              data={projects}
              total={data?.total ?? 0}
              page={search.page}
              pageSize={search.size}
              pages={data?.pages ?? 0}
              onPageChange={(page) => onSearchChange({ page })}
              onPageSizeChange={(size) => onSearchChange({ size, page: 1 })}
              isLoading={isFetching}
              toolbarSlot={
                <SearchInput
                  value={search.search}
                  onSearchChange={(value) =>
                    onSearchChange({ search: value, page: 1 })
                  }
                  placeholder="Search projects..."
                />
              }
              emptyState={
                activeTab === "active" ? (
                  <EmptyState onCreate={() => setIsCreating(true)} />
                ) : (
                  <ArchivedEmptyState />
                )
              }
            />
          </div>
        )}
      </>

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
        resourceName="Project"
        title="Archive Project"
        description="Are you sure? This will cancel all active roles associated with it."
        confirmText="Archive"
        successMessage="Project archived"
        onConfirm={() => archiveProject(archiveId!)}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        resourceName="Project"
        title="Delete Permanently"
        description="This will permanently remove this project and all its associated data (roles, applications, assignments). This action cannot be undone."
        confirmText="Delete"
        successMessage="Project deleted permanently"
        onConfirm={() => deleteProjectMut(deleteId!)}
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

function ArchivedEmptyState() {
  return (
    <div className="border-border bg-muted/10 flex h-full min-h-90 flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center">
      <div className="bg-muted mb-5 rounded-full p-4">
        <Inbox className="text-muted-foreground h-8 w-8" />
      </div>
      <h3 className="text-foreground text-lg font-semibold tracking-tight">
        No archived projects
      </h3>
      <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed">
        Projects that have been archived will appear here.
      </p>
    </div>
  )
}
