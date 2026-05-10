import {
  Calendar,
  Crown,
  FolderKanban,
  Users,
} from "lucide-react"
import { toast } from "react-hot-toast"

import { PageHeader } from "@/components/global/PageHeader"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import { MarketplaceRoleCard } from "./MarketplaceRoleCard"
import Loader from "@/components/svg/Loader"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import { useApplyToRole } from "@/hooks/mutations/collaborator/useApplicationMutations"
import type { UUID } from "@/types/global"
import {
  CollaboratorPreviewDialog,
  useCollaboratorPreview,
} from "@/components/global/CollaboratorPreviewDialog"

type Props = {
  projectId: UUID
}

export function MarketplaceDetailContent({ projectId }: Props) {
  const { data: project, isLoading } = useMarketplaceProject(projectId)
  const { mutateAsync: applyToRole } = useApplyToRole(projectId)
  const { previewDialogProps, openPreview } = useCollaboratorPreview()

  if (isLoading) {
    return (
      <div className="min-h-content-area flex w-full flex-col items-center justify-center">
        <Loader />
      </div>
    )
  }

  if (!project) return null

  const dateRange = (() => {
    const start = new Date(project.start_date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    if (!project.end_date) return start
    const end = new Date(project.end_date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    return `${start} – ${end}`
  })()

  const handleApply = async (roleId: number) => {
    const toastId = toast.loading("Submitting application…")
    try {
      await applyToRole(roleId)
      toast.success("Application submitted!", { id: toastId })
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to apply"
      toast.error(message, { id: toastId })
    }
  }

  return (
    <div className="min-h-content-area custom-scrollbar flex flex-col gap-6">
      {/* Header */}
      <PageHeader
        title={project.name}
        showBack={true}
        backLabel="Back to Projects"
        description={`${project.roles.length} open role${project.roles.length !== 1 ? "s" : ""} • ${project.remaining_capacity}h/week available`}
        actions={
          project.is_lead ? (
            <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 dark:bg-amber-900/20">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                You lead this project
              </span>
            </div>
          ) : undefined
        }
      />

      {/* Project Info Card */}
      <div className="border-border bg-card rounded-xl border p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            {project.description && (
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                {project.description}
              </p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="text-muted-foreground flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span className="font-medium">{dateRange}</span>
              </div>
              <Badge variant="default" className="text-xs font-semibold">
                {project.status}
              </Badge>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              openPreview(project.lead.id)
            }}
            className="flex items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-muted/40 cursor-pointer"
          >
            <div className="ring-border h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2">
              <UserAvatar
                imageUrl={project.lead.image_url}
                firstName={project.lead.first_name}
                lastName={project.lead.last_name}
              />
            </div>
            <div className="text-left">
              <p className="text-foreground text-sm font-semibold">
                {project.lead.first_name} {project.lead.last_name}
              </p>
              <p className="text-muted-foreground text-xs">Project Lead</p>
            </div>
          </button>
        </div>
      </div>

      {/* Capacity Indicator */}
      <div className="border-border bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground font-medium">
            Your Weekly Capacity
          </span>
          <span className="text-muted-foreground text-xs">
            {project.remaining_capacity}h of 40h available
          </span>
        </div>
        <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
          <div
            className={`h-full transition-all duration-300 ${
              project.remaining_capacity >= 20
                ? "bg-green-500"
                : project.remaining_capacity >= 8
                  ? "bg-amber-500"
                  : "bg-red-500"
            }`}
            style={{
              width: `${(project.remaining_capacity / 40) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Current Team */}
      {project.team_members.length > 0 && (
        <div className="border-border bg-card rounded-xl border p-5">
          <div className="mb-3 flex items-center gap-2">
            <Users className="text-primary h-4 w-4" />
            <h3 className="text-foreground text-sm font-semibold">
              Current Team ({project.team_members.length})
            </h3>
          </div>
          <div className="flex flex-col gap-2">
            {project.team_members.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => openPreview(member.id)}
                className="hover:bg-muted/30 flex items-center gap-3 rounded-lg p-2 transition-colors cursor-pointer w-full"
              >
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
                  <UserAvatar
                    imageUrl={member.image_url}
                    firstName={member.first_name}
                    lastName={member.last_name}
                  />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-foreground text-sm font-medium truncate">
                    {member.first_name} {member.last_name}
                  </p>
                  <p className="text-muted-foreground text-xs truncate">
                    {member.role_title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Roles List */}
      <div>
        <h2 className="text-foreground mb-4 text-lg font-semibold">
          Open Roles
        </h2>
        {project.roles.length === 0 ? (
          <div className="border-border bg-muted/10 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
            <FolderKanban className="text-muted-foreground mb-3 h-8 w-8" />
            <p className="text-foreground font-medium">
              No open roles available
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              All positions in this project have been filled.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {project.roles.map((role) => (
              <MarketplaceRoleCard
                key={role.id}
                role={role}
                isLead={project.is_lead}
                remainingCapacity={project.remaining_capacity}
                onApply={handleApply}
              />
            ))}
          </div>
        )}
      </div>
      <CollaboratorPreviewDialog {...previewDialogProps} />
    </div>
  )
}
