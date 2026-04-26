import { useNavigate } from "@tanstack/react-router"
import { ArrowLeft, BarChart3 } from "lucide-react"
import { toast } from "react-hot-toast"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { Button } from "@/components/ui/button"

import { ApplicationsDrawer } from "./ApplicationsDrawer"
import { DirectAssignDialog } from "./DirectAssignDialog"
import { ProjectDetailHeader } from "./ProjectDetailHeader"
import { ProjectRolesList } from "./ProjectRolesList"
import { RoleDialog } from "./RoleDialog"

import Loader from "@/components/svg/Loader"
import {
    useArchiveProject,
    useCancelRole,
    useCreateRole,
    useDirectAssign,
    useTogglePublish,
    useUpdateRole,
} from "@/hooks/mutations/hr/useProjectMutations"
import { useProject } from "@/hooks/query/hr/useProjects"
import { useProjectUIStore } from "@/store/hr/useProjectUIStore"
import type { ProjectRoleCreate } from "@/types/hr/project"
import type { Project } from "@/types/project"

type Props = {
  projectId: Project["id"]
}

export function ProjectDetailsContent({ projectId }: Props) {
  const navigate = useNavigate()
  const ui = useProjectUIStore()

  const { data: project, isLoading } = useProject(projectId)

  const { mutateAsync: createRole } = useCreateRole()
  const { mutateAsync: togglePublish } = useTogglePublish(projectId)
  const { mutateAsync: directAssign } = useDirectAssign(projectId)
  const { mutateAsync: cancelRole } = useCancelRole(projectId)
  const { mutateAsync: archiveProject } = useArchiveProject()
  const { mutateAsync: updateRole } = useUpdateRole(projectId)

  if (isLoading) {
    return (
      <div className="flex h-content-area w-full flex-col items-center justify-center">
        <Loader/>
      </div>
    )
  }

  if (!project) return null

  const fulfilledCount =
    project.roles?.filter((r) => r.status === "FULFILLED").length ?? 0
  const staffingPercentage =
    project.roles_count > 0
      ? Math.round((fulfilledCount / project.roles_count) * 100)
      : 0

  return (
    <div className="h-content-area custom-scrollbar flex flex-col gap-6 overflow-y-auto p-6 pr-2">
      {/* Back Button & Title Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              navigate({
                to: "/hr/projects",
                search: (prev: any) => ({ ...prev, page: 1 }),
              })
            }
            className="hover:bg-muted h-10 w-10 rounded-xl"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-foreground line-clamp-1 text-2xl font-bold sm:text-3xl">
              {project.name}
            </h1>
            <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4" />
                <span className="font-medium">
                  {staffingPercentage}% Staffed
                </span>
              </div>
              <span>•</span>
              <span>{project.roles_count} Roles</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {project.roles_count > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground font-medium">
              Staffing Progress
            </span>
            <span className="text-muted-foreground text-xs">
              {fulfilledCount} of {project.roles_count} roles filled
            </span>
          </div>
          <div className="bg-muted h-2 overflow-hidden rounded-full">
            <div
              className="from-primary to-primary/80 h-full bg-gradient-to-r transition-all duration-300"
              style={{ width: `${staffingPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <ProjectDetailHeader
        project={project}
        onArchive={ui.openArchiveConfirm}
      />

      <ProjectRolesList
        project={project}
        onAddRole={ui.openCreateRole}
        onAssignRole={ui.openAssignRole}
        onPublishRole={async (role) => {
          const toastId = toast.loading("Publishing…")
          try {
            await togglePublish({
              roleId: role.id,
              payload: { is_published: true },
            })
            toast.success("Role published to marketplace!", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to publish", {
              id: toastId,
            })
          }
        }}
        onUnpublishRole={async (role) => {
          const toastId = toast.loading("Unpublishing…")
          try {
            await togglePublish({
              roleId: role.id,
              payload: { is_published: false },
            })
            toast.success("Role unpublished", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to unpublish", {
              id: toastId,
            })
          }
        }}
        onViewApplications={ui.openApplications}
        onEditRole={ui.openEditRole}
        onCancelRole={ui.openCancelConfirm}
      />

      {/* Modals and Drawers */}
      {ui.showRoleDialog && (
        <RoleDialog
          key="create-role"
          open={ui.showRoleDialog}
          onOpenChange={ui.onOpenChangeRoleDialog}
          mode="create"
          onCreate={async (payload: ProjectRoleCreate) => {
            await createRole({ projectId, payload })
          }}
        />
      )}

      {ui.editingRole && (
        <RoleDialog
          key={`edit-${ui.editingRole.id}`}
          open={!!ui.editingRole}
          onOpenChange={(open) => !open && ui.closeAll()}
          mode="update"
          defaultValues={{
            title: ui.editingRole.title,
            description: ui.editingRole.description ?? undefined,
            skill_ids: ui.editingRole.skills.map((s) => s.id),
            skills: ui.editingRole.skills,
            start_date: ui.editingRole.start_date,
            end_date: ui.editingRole.end_date ?? undefined,
            hours_per_week: ui.editingRole.hours_per_week,
          }}
          onUpdate={async (payload) => {
            await updateRole({ roleId: ui.editingRole!.id, payload })
            ui.closeAll()
          }}
        />
      )}

      {ui.assigningRole && (
        <DirectAssignDialog
          open={!!ui.assigningRole}
          onOpenChange={(open) => !open && ui.closeAll()}
          roleTitle={ui.assigningRole.title}
          onAssign={(collaboratorId) =>
            directAssign({
              roleId: ui.assigningRole!.id,
              payload: { collaborator_id: collaboratorId },
            })
          }
        />
      )}

      {ui.viewingAppsRole && (
        <ApplicationsDrawer
          open={!!ui.viewingAppsRole}
          onOpenChange={(open) => !open && ui.closeAll()}
          roleId={ui.viewingAppsRole.id}
          roleTitle={ui.viewingAppsRole.title}
          projectId={projectId}
        />
      )}

      <ConfirmDialog
        open={ui.cancellingRoleId !== null}
        onOpenChange={(open) => !open && ui.closeAll()}
        resourceName="Role"
        title="Cancel this role?"
        description="The role will be marked as cancelled. This cannot be undone."
        confirmText="Cancel Role"
        successMessage="Role cancelled successfully"
        onConfirm={() => cancelRole(ui.cancellingRoleId!)}
      />

      <ConfirmDialog
        open={ui.showArchiveConfirm}
        onOpenChange={ui.onOpenChangeArchiveConfirm}
        resourceName="Project"
        title="Archive project?"
        description="The project will be hidden from active views but all data will be preserved."
        confirmText="Archive Project"
        successMessage="Project archived successfully"
        onConfirm={async () => {
          await archiveProject(projectId)
          ui.closeAll()
          navigate({
            to: "/hr/projects",
            search: (prev: any) => ({ ...prev, page: 1 }),
          })
        }}
      />
    </div>
  )
}
