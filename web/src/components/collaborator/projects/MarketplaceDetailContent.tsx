import { useNavigate } from "@tanstack/react-router"
import {
  ArrowLeft,
  Calendar,
  Clock,
  Crown,
  FolderKanban,
  Users,
} from "lucide-react"
import { toast } from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "@/components/global/UserAvatar"
import { MarketplaceRoleCard } from "./MarketplaceRoleCard"
import Loader from "@/components/svg/Loader"
import { useMarketplaceProject } from "@/hooks/query/collaborator/useMarketplace"
import { useApplyToRole } from "@/hooks/mutations/collaborator/useApplicationMutations"
import type { UUID } from "@/types/global"

type Props = {
  projectId: UUID
}

export function MarketplaceDetailContent({ projectId }: Props) {
  const navigate = useNavigate()
  const { data: project, isLoading } = useMarketplaceProject(projectId)
  const { mutateAsync: applyToRole } = useApplyToRole(projectId)

  if (isLoading) {
    return (
      <div className="flex h-content-area w-full flex-col items-center justify-center">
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
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to apply"
      toast.error(message, { id: toastId })
    }
  }

  return (
    <div className="h-content-area custom-scrollbar flex flex-col gap-6 overflow-y-auto p-6 pr-2">
      {/* Back + Title */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              navigate({
                to: "/collaborator/projects",
                search: (prev: any) => ({ ...prev, page: 1 }),
              })
            }
            className="hover:bg-muted h-10 w-10 rounded-xl"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-foreground line-clamp-1 text-2xl font-bold sm:text-3xl">
                {project.name}
              </h1>
              {project.is_lead && (
                <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 dark:bg-amber-900/20">
                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    You lead this project
                  </span>
                </div>
              )}
            </div>
            <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              <span className="font-medium">
                {project.roles.length} open role
                {project.roles.length !== 1 ? "s" : ""}
              </span>
              <span>•</span>
              <Clock className="h-4 w-4" />
              <span>{project.remaining_capacity}h/week available</span>
            </div>
          </div>
        </div>
      </div>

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

          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-border">
              <UserAvatar
                imageUrl={project.lead.image_url}
                firstName={project.lead.first_name}
                lastName={project.lead.last_name}
              />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold">
                {project.lead.first_name} {project.lead.last_name}
              </p>
              <p className="text-muted-foreground text-xs">Project Lead</p>
            </div>
          </div>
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
    </div>
  )
}
