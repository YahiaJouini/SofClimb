import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { useNavigate } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"

import { ProjectDetailHeader } from "./ProjectDetailHeader"
import { ProjectRolesList } from "./ProjectRolesList"
import { RoleDialog } from "../RoleDialog"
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
import type { ProjectRole, ProjectRoleCreate } from "@/types/hr/project"
import type { UUID } from "@/types/global"

type Props = {
  projectId: UUID
}

export function ProjectDetailsContent({ projectId }: Props) {
  const navigate = useNavigate()

  const { data: project, isLoading } = useProject(projectId)

  const { mutateAsync: createRole } = useCreateRole()
  const { mutateAsync: togglePublish } = useTogglePublish(projectId)
  const { mutateAsync: directAssign } = useDirectAssign(projectId)
  const { mutateAsync: cancelRole } = useCancelRole(projectId)
  const { mutateAsync: archiveProject } = useArchiveProject()
  const { mutateAsync: updateRole } = useUpdateRole(projectId)

  const [showRoleDialog, setShowRoleDialog] = useState(false)
  const [assigningRole, setAssigningRole] = useState<ProjectRole | null>(null)
  const [viewingAppsRole, setViewingAppsRole] = useState<ProjectRole | null>(null)
  const [cancellingRoleId, setCancellingRoleId] = useState<number | null>(null)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)
  const [editingRole, setEditingRole] = useState<ProjectRole | null>(null)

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
    <div className="flex flex-col gap-6 p-6 overflow-y-auto">
      {/* Back button */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({
            to: "/hr/projects",
            search: (prev: any) => ({ ...prev, page: 1 }),
          })}
          className="gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Button>
      </div>

      <ProjectDetailHeader 
        project={project} 
        onArchive={() => setShowArchiveConfirm(true)} 
      />

      <ProjectRolesList 
        project={project}
        onAddRole={() => setShowRoleDialog(true)}
        onAssignRole={setAssigningRole}
        onPublishRole={async (role) => {
          const toastId = toast.loading("Publishing…")
          try {
            await togglePublish({ roleId: role.id, payload: { is_published: true } })
            toast.success("Role published to marketplace!", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to publish", { id: toastId })
          }
        }}
        onUnpublishRole={async (role) => {
          const toastId = toast.loading("Unpublishing…")
          try {
            await togglePublish({ roleId: role.id, payload: { is_published: false } })
            toast.success("Role unpublished", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to unpublish", { id: toastId })
          }
        }}
        onViewApplications={setViewingAppsRole}
        onEditRole={setEditingRole}
        onCancelRole={setCancellingRoleId}
      />

      {/* Modals and Drawers */}
      {showRoleDialog && (
        <RoleDialog
          key="create-role"
          open={showRoleDialog}
          onOpenChange={setShowRoleDialog}
          mode="create"
          onCreate={async (payload: ProjectRoleCreate) => {
            await createRole({ projectId, payload })
          }}
        />
      )}

      {editingRole && (
        <RoleDialog
          key={`edit-${editingRole.id}`}
          open={!!editingRole}
          onOpenChange={(open) => !open && setEditingRole(null)}
          mode="update"
          defaultValues={{
            title: editingRole.title,
            description: editingRole.description ?? undefined,
            skill_ids: editingRole.skills.map((s) => s.id),
            skills: editingRole.skills,
            start_date: editingRole.start_date,
            end_date: editingRole.end_date ?? undefined,
            hours_per_week: editingRole.hours_per_week,
          }}
          onUpdate={async (payload: ProjectRoleCreate) => {
            await updateRole({ roleId: editingRole.id, payload })
            setEditingRole(null)
          }}
        />
      )}

      {assigningRole && (
        <DirectAssignDialog
          open={!!assigningRole}
          onOpenChange={(open) => !open && setAssigningRole(null)}
          roleTitle={assigningRole.title}
          onAssign={async (collaboratorId) => {
            const toastId = toast.loading("Assigning…")
            try {
              await directAssign({ roleId: assigningRole.id, payload: { collaborator_id: collaboratorId } })
              toast.success("Collaborator assigned!", { id: toastId })
              setAssigningRole(null)
            } catch (err: any) {
              toast.error(err?.response?.data?.message ?? "Failed to assign", { id: toastId })
            }
          }}
        />
      )}

      {viewingAppsRole && (
        <ApplicationsDrawer
          open={!!viewingAppsRole}
          onOpenChange={(open) => !open && setViewingAppsRole(null)}
          roleId={viewingAppsRole.id}
          roleTitle={viewingAppsRole.title}
          projectId={projectId}
        />
      )}

      <ConfirmDialog
        open={cancellingRoleId !== null}
        onOpenChange={(open) => !open && setCancellingRoleId(null)}
        title="Cancel this role?"
        description="The need will be marked as cancelled. This cannot be undone."
        confirmText="Cancel Role"
        onConfirm={async () => {
          if (!cancellingRoleId) return
          const toastId = toast.loading("Cancelling…")
          try {
            await cancelRole(cancellingRoleId)
            toast.success("Role cancelled", { id: toastId })
            setCancellingRoleId(null)
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to cancel role", { id: toastId })
          }
        }}
      />

      <ConfirmDialog
        open={showArchiveConfirm}
        onOpenChange={setShowArchiveConfirm}
        title="Archive project?"
        description="The project will be hidden from active views but all data will be preserved."
        confirmText="Archive"
        onConfirm={async () => {
          const toastId = toast.loading("Archiving…")
          try {
            await archiveProject(projectId)
            toast.success("Project archived!", { id: toastId })
            navigate({
              to: "/hr/projects",
              search: (prev: any) => ({ ...prev, page: 1 }),
            })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to archive", { id: toastId })
          }
        }}
      />
    </div>
  )
}
