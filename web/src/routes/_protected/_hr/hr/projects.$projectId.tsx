import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"

import { ProjectDetailHeader } from "@/components/hr/projects/ProjectDetailHeader"
import { ProjectNeedsList } from "@/components/hr/projects/ProjectNeedsList"
import { NeedDialog } from "@/components/hr/projects/NeedDialog"
import { DirectAssignDialog } from "@/components/hr/projects/DirectAssignDialog"
import { ApplicationsDrawer } from "@/components/hr/projects/ApplicationsDrawer"

import { useProject } from "@/hooks/query/hr/useProjects"
import {
  useCreateNeed,
  useUpdateNeed,
  useCancelNeed,
  useTogglePublish,
  useDirectAssign,
  useArchiveProject,
} from "@/hooks/mutations/hr/useProjectMutations"
import type { ProjectNeed, ProjectNeedCreate } from "@/types/hr/project"

export const Route = createFileRoute("/_protected/_hr/hr/projects/$projectId")({
  component: ProjectDetailRoute,
})

function ProjectDetailRoute() {
  const { projectId } = Route.useParams()
  const navigate = Route.useNavigate()

  const { data: project, isLoading } = useProject(projectId)

  const { mutateAsync: createNeed } = useCreateNeed()
  const { mutateAsync: togglePublish } = useTogglePublish(projectId)
  const { mutateAsync: directAssign } = useDirectAssign(projectId)
  const { mutateAsync: cancelNeed } = useCancelNeed(projectId)
  const { mutateAsync: archiveProject } = useArchiveProject()
  const { mutateAsync: updateNeed } = useUpdateNeed(projectId)

  const [showNeedDialog, setShowNeedDialog] = useState(false)
  const [assigningNeed, setAssigningNeed] = useState<ProjectNeed | null>(null)
  const [viewingAppsNeed, setViewingAppsNeed] = useState<ProjectNeed | null>(null)
  const [cancellingNeedId, setCancellingNeedId] = useState<number | null>(null)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)
  const [editingNeed, setEditingNeed] = useState<ProjectNeed | null>(null)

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
            search: { page: 1, size: 20, search: null },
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

      <ProjectNeedsList 
        project={project}
        onAddNeed={() => setShowNeedDialog(true)}
        onAssignNeed={setAssigningNeed}
        onPublishNeed={async (need) => {
          const toastId = toast.loading("Publishing…")
          try {
            await togglePublish({ needId: need.id, payload: { is_published: true } })
            toast.success("Need published to marketplace!", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to publish", { id: toastId })
          }
        }}
        onUnpublishNeed={async (need) => {
          const toastId = toast.loading("Unpublishing…")
          try {
            await togglePublish({ needId: need.id, payload: { is_published: false } })
            toast.success("Need unpublished", { id: toastId })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to unpublish", { id: toastId })
          }
        }}
        onViewApplications={setViewingAppsNeed}
        onEditNeed={setEditingNeed}
        onCancelNeed={setCancellingNeedId}
      />

      {/* Modals and Drawers */}
      {showNeedDialog && (
        <NeedDialog
          key="create-need"
          open={showNeedDialog}
          onOpenChange={setShowNeedDialog}
          mode="create"
          onCreate={async (payload: ProjectNeedCreate) => {
            const toastId = toast.loading("Creating need…")
            try {
              await createNeed({ projectId, payload })
              toast.success("Need created!", { id: toastId })
            } catch (err: any) {
              toast.error(err?.response?.data?.message ?? "Failed to create need", { id: toastId })
              throw err
            }
          }}
        />
      )}

      {editingNeed && (
        <NeedDialog
          key={`edit-${editingNeed.id}`}
          open={!!editingNeed}
          onOpenChange={(open) => !open && setEditingNeed(null)}
          mode="update"
          defaultValues={{
            title: editingNeed.title,
            description: editingNeed.description ?? undefined,
            skill_ids: editingNeed.skills.map((s) => s.id),
            skills: editingNeed.skills,
            start_date: editingNeed.start_date,
            end_date: editingNeed.end_date ?? undefined,
            hours_per_week: editingNeed.hours_per_week,
          }}
          onUpdate={async (payload: ProjectNeedCreate) => {
            const toastId = toast.loading("Updating need…")
            try {
              await updateNeed({ needId: editingNeed.id, payload })
              toast.success("Need updated!", { id: toastId })
              setEditingNeed(null)
            } catch (err: any) {
              toast.error(err?.response?.data?.message ?? "Failed to update need", { id: toastId })
              throw err
            }
          }}
        />
      )}

      {assigningNeed && (
        <DirectAssignDialog
          open={!!assigningNeed}
          onOpenChange={(open) => !open && setAssigningNeed(null)}
          needTitle={assigningNeed.title}
          onAssign={async (collaboratorId) => {
            const toastId = toast.loading("Assigning…")
            try {
              await directAssign({ needId: assigningNeed.id, payload: { collaborator_id: collaboratorId } })
              toast.success("Collaborator assigned!", { id: toastId })
              setAssigningNeed(null)
            } catch (err: any) {
              toast.error(err?.response?.data?.message ?? "Failed to assign", { id: toastId })
            }
          }}
        />
      )}

      {viewingAppsNeed && (
        <ApplicationsDrawer
          open={!!viewingAppsNeed}
          onOpenChange={(open) => !open && setViewingAppsNeed(null)}
          needId={viewingAppsNeed.id}
          needTitle={viewingAppsNeed.title}
          projectId={projectId}
        />
      )}

      <ConfirmDialog
        open={cancellingNeedId !== null}
        onOpenChange={(open) => !open && setCancellingNeedId(null)}
        title="Cancel this need?"
        description="The need will be marked as cancelled. This cannot be undone."
        confirmText="Cancel Need"
        onConfirm={async () => {
          if (!cancellingNeedId) return
          const toastId = toast.loading("Cancelling…")
          try {
            await cancelNeed(cancellingNeedId)
            toast.success("Need cancelled", { id: toastId })
            setCancellingNeedId(null)
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to cancel need", { id: toastId })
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
              search: { page: 1, size: 20, search: null },
            })
          } catch (err: any) {
            toast.error(err?.response?.data?.message ?? "Failed to archive", { id: toastId })
          }
        }}
      />
    </div>
  )
}
