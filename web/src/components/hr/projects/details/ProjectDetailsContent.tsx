import { ArrowLeft, Calendar } from "lucide-react"
import { toast } from "sonner"
import { useNavigate } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"

import { ProjectDetailHeader } from "./ProjectDetailHeader"
import { ProjectRolesList } from "./ProjectRolesList"
import { RoleDialog } from "./RoleDialog"
import { DirectAssignDialog } from "./DirectAssignDialog"
import { ApplicationsDrawer } from "./ApplicationsDrawer"

import { useProject } from "@/hooks/query/hr/useProjects"
import {
  useCreateRole,
  useUpdateRole,
  useCancelRole,
  useTogglePublish,
  useDirectAssign,
  useArchiveProject,
} from "@/hooks/mutations/hr/useProjectMutations"
import { useProjectUIStore } from "@/store/hr/useProjectUIStore"
import type { Project, ProjectRoleCreate } from "@/types/hr/project"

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
      <div className="flex flex-col gap-6 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (!project) return null

  return (
    <div className="h-content-area custom-scrollbar flex flex-col gap-6 overflow-y-auto pr-2">
      {/* Header and Back Button Aligned with the exact styling of parent page */}
      <div className="mb-2 flex flex-col justify-between gap-4 md:flex-row md:items-center">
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
            className="h-10 w-10 shrink-0 rounded-xl"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-foreground line-clamp-1 text-2xl font-bold tracking-tight">
              {project.name}
            </h2>
            <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(project.start_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span>•</span>
              <span>
                {Math.round(
                  (project.fulfilled_count / Math.max(1, project.roles_count)) *
                    100,
                )}
                % Staffed
              </span>
            </div>
          </div>
        </div>

        {/* We can place additional project-level actions here if we want them aligned to the right side, but they remain in the card below for now */}
      </div>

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
          onUpdate={async (payload: ProjectRoleCreate) => {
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
          onAssign={async (collaboratorId) => {
            const toastId = toast.loading("Assigning…")
            try {
              await directAssign({
                roleId: ui.assigningRole!.id,
                payload: { collaborator_id: collaboratorId },
              })
              toast.success("Collaborator assigned!", { id: toastId })
              ui.closeAll()
            } catch (err: any) {
              toast.error(err?.response?.data?.message ?? "Failed to assign", {
                id: toastId,
              })
            }
          }}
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
        title="Cancel this role?"
        description="The role will be marked as cancelled. This cannot be undone."
        confirmText="Cancel Role"
        onConfirm={async () => {
          if (!ui.cancellingRoleId) return
          const toastId = toast.loading("Cancelling…")
          try {
            await cancelRole(ui.cancellingRoleId)
            toast.success("Role cancelled", { id: toastId })
            ui.closeAll()
          } catch (err: any) {
            toast.error(
              err?.response?.data?.message ?? "Failed to cancel role",
              { id: toastId },
            )
          }
        }}
      />

      <ConfirmDialog
        open={ui.showArchiveConfirm}
        onOpenChange={ui.onOpenChangeArchiveConfirm}
        title="Archive project?"
        description="The project will be hidden from active views but all data will be preserved."
        confirmText="Archive"
        onConfirm={async () => {
          const toastId = toast.loading("Archiving…")
          try {
            await archiveProject(projectId)
            toast.success("Project archived!", { id: toastId })
            ui.closeAll()
            navigate({
              to: "/hr/projects",
              search: (prev: any) => ({ ...prev, page: 1 }),
            })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to archive", {
              id: toastId,
            })
          }
        }}
      />
    </div>
  )
}
