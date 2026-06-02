import { useNavigate } from "@tanstack/react-router"
import { Briefcase } from "lucide-react"
import { useState } from "react"
import { PageHeader } from "@/components/global/PageHeader"
import { toast } from "react-hot-toast"

import { ConfirmDialog } from "@/components/global/ConfirmDialog"

import { ApplicationsDialog } from "./ApplicationsDialog"
import { DirectAssignDialog } from "./DirectAssignDialog"
import { ProjectDetailHeader } from "./ProjectDetailHeader"
import { ProjectRolesList } from "./ProjectRolesList"
import { RoleDialog } from "./RoleDialog"
import { TeamRosterDialog } from "./TeamRosterDialog"
import Loader from "@/components/svg/Loader"
import {
  useArchiveProject,
  useCancelRole,
  useCreateRole,
  useDeleteProject,
  useDirectAssign,
  useTogglePublish,
  useUnassign,
  useUnassignByCollaborator,
  useUpdateRole,
} from "@/hooks/mutations/talent-manager/useProjectMutations"
import { useProject } from "@/hooks/query/talent-manager/useProjects"
import { useProjectUIStore } from "@/store/talent-manager/useProjectUIStore"
import type { ProjectRoleCreate } from "@/types/talent-manager/project"
import type { Project } from "@/types/project"

type Props = {
  projectId: Project["id"]
}

export function ProjectDetailsContent({ projectId }: Props) {
  const navigate = useNavigate()
  const ui = useProjectUIStore()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const { data: project, isLoading } = useProject(projectId)

  const { mutateAsync: createRole } = useCreateRole()
  const { mutateAsync: togglePublish } = useTogglePublish(projectId)
  const { mutateAsync: directAssign } = useDirectAssign(projectId)
  const { mutateAsync: cancelRole } = useCancelRole(projectId)
  const { mutateAsync: archiveProject } = useArchiveProject()
  const { mutateAsync: deleteProjectMut } = useDeleteProject()
  const { mutateAsync: updateRole } = useUpdateRole(projectId)
  const { mutateAsync: unassign } = useUnassign(projectId)
  const { mutateAsync: unassignByCollaborator } =
    useUnassignByCollaborator(projectId)

  if (isLoading) {
    return (
      <div className="min-h-content-area flex w-full flex-col items-center justify-center">
        <Loader className="h-8 w-8" />
      </div>
    )
  }

  if (!project) return null

  const rolesCount = project.roles?.length ?? project.roles_count ?? 0
  const fulfilledCount =
    project.roles?.filter((r) => r.status === "FULFILLED").length ?? 0
  const staffingPercentage =
    rolesCount > 0 ? Math.round((fulfilledCount / rolesCount) * 100) : 0

  return (
    <div className="min-h-content-area custom-scrollbar flex flex-col">
      <PageHeader
        title={project.name}
        showBack={true}
        backLabel="Back to Projects"
        icon={Briefcase}
        description={`${staffingPercentage}% Staffed • ${rolesCount} Role${rolesCount !== 1 ? "s" : ""}`}
      />

      <div className="flex flex-col gap-6">
        {/* Progress Bar */}
        {rolesCount > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground font-medium">
                Staffing Progress
              </span>
              <span className="text-muted-foreground text-xs">
                {fulfilledCount} of {rolesCount} roles filled
              </span>
            </div>
            <div className="bg-muted h-2 overflow-hidden rounded-full">
              <div
                className="from-primary to-primary/80 h-full bg-linear-to-r transition-all duration-300"
                style={{ width: `${staffingPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <ProjectDetailHeader
          project={project}
          onArchive={ui.openArchiveConfirm}
          onDelete={() => setShowDeleteConfirm(true)}
          onViewTeam={ui.openTeamRoster}
        />

        {/* Roles List (no more tabs) */}
        <ProjectRolesList
          project={project}
          onAddRole={ui.openCreateRole}
          onAssignRole={ui.openAssignRole}
          onUnassignRole={(roleId, collab) =>
            ui.openUnassignConfirm(roleId, collab)
          }
          onPublishRole={async (role) => {
            const toastId = toast.loading("Publishing…")
            try {
              await togglePublish({
                roleId: role.id,
                payload: { is_published: true },
              })
              toast.success("Role published!", { id: toastId })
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
              toast.error(
                err?.response?.data?.message ?? "Failed to unpublish",
                {
                  id: toastId,
                },
              )
            }
          }}
          onViewApplications={ui.openApplications}
          onEditRole={ui.openEditRole}
          onCancelRole={ui.openCancelConfirm}
          onViewProfile={(id) => navigate({ to: `/talent-manager/profiles/${id}` })}
        />
      </div>

      {/* Team Roster Modal */}
      <TeamRosterDialog
        open={ui.showTeamRoster}
        onOpenChange={(open) => !open && ui.closeAll()}
        projectId={projectId}
        lead={project.lead}
        onUnassign={(member) => ui.openRosterUnassign(member)}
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
            headcount: ui.editingRole.headcount,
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
          role={ui.assigningRole}
          onAssign={(collaboratorId) =>
            directAssign({
              roleId: ui.assigningRole!.id,
              payload: { collaborator_id: collaboratorId },
            })
          }
        />
      )}

      {ui.viewingAppsRole && (
        <ApplicationsDialog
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

      {/* Unassign from role card */}
      <ConfirmDialog
        open={ui.unassigningInfo !== null}
        onOpenChange={(open) => !open && ui.closeAll()}
        resourceName="Assignment"
        title="Remove assignment?"
        description={
          ui.unassigningInfo
            ? `Remove ${ui.unassigningInfo.collaborator.first_name ?? ""} ${ui.unassigningInfo.collaborator.last_name ?? ""} from this role? Their capacity will be released.`
            : ""
        }
        confirmText="Remove"
        successMessage="Collaborator unassigned successfully"
        onConfirm={async () => {
          if (!ui.unassigningInfo) return
          await unassignByCollaborator({
            roleId: ui.unassigningInfo.roleId,
            collaboratorId: ui.unassigningInfo.collaborator.id,
          })
        }}
      />

      {/* Unassign from roster tab */}
      <ConfirmDialog
        open={ui.unassigningRosterMember !== null}
        onOpenChange={(open) => !open && ui.closeAll()}
        resourceName="Assignment"
        title="Remove from project?"
        description={
          ui.unassigningRosterMember
            ? `Remove ${ui.unassigningRosterMember.collaborator.first_name ?? ""} ${ui.unassigningRosterMember.collaborator.last_name ?? ""} from "${ui.unassigningRosterMember.role_title}"? Their capacity will be released.`
            : ""
        }
        confirmText="Remove"
        successMessage="Collaborator unassigned successfully"
        onConfirm={async () => {
          if (!ui.unassigningRosterMember) return
          await unassign({
            roleId: ui.unassigningRosterMember.role_id,
            assignmentId: ui.unassigningRosterMember.assignment_id,
          })
        }}
      />

      <ConfirmDialog
        open={ui.showArchiveConfirm}
        onOpenChange={ui.onOpenChangeArchiveConfirm}
        resourceName="Project"
        title="Archive project?"
        description="The project will be hidden from active views but all data will be preserved. All active assignments will be released and pending applications will be rejected."
        confirmText="Archive Project"
        successMessage="Project archived successfully"
        onConfirm={async () => {
          await archiveProject(projectId)
          ui.closeAll()
          navigate({
            to: "/talent-manager/projects",
            search: (prev: any) => ({ ...prev, page: 1 }),
          })
        }}
      />

      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        resourceName="Project"
        title="Delete permanently?"
        description="This will permanently remove this project and all its associated data (roles, applications, assignments). This action cannot be undone."
        confirmText="Delete Permanently"
        successMessage="Project deleted permanently"
        onConfirm={async () => {
          await deleteProjectMut(projectId)
          setShowDeleteConfirm(false)
          navigate({
            to: "/talent-manager/projects",
            search: (prev: any) => ({ ...prev, page: 1 }),
          })
        }}
      />

    </div>
  )
}
