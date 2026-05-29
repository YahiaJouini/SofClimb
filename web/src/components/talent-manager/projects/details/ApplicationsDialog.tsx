import {
  ArchiveBook,
  More,
  User,
  SearchStatus1,
  TickCircle,
  CloseCircle,
  Magicpen,
  ArrowDown2,
  ArrowUp2,
} from "iconsax-react"
import { useMemo, useState } from "react"
import { toast } from "react-hot-toast"

import { useNavigate } from "@tanstack/react-router"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BaseDialog } from "@/components/global/BaseDialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  useReviewApplication,
  useRankApplications,
} from "@/hooks/mutations/talent-manager/useProjectMutations"
import { useRoleApplications } from "@/hooks/query/talent-manager/useProjects"
import type {
  ApplicationReviewStatus,
  ApplicationStatus,
  Project,
  ProjectApplication,
} from "@/types/project"
import type { ApplicantRankingDetail } from "@/types/talent-manager/staffing"
import { format } from "date-fns"
import { RejectionDialog, type RejectionData } from "./RejectionDialog"

import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ORDER,
} from "@/config/constants"

import type { BaseDialogProps } from "@/types/dialog"

type ApplicationsDialogProps = {
  roleId: number
  roleTitle: string
  projectId: Project["id"]
} & BaseDialogProps

export function ApplicationsDialog({
  open,
  onOpenChange,
  roleId,
  roleTitle,
  projectId,
}: ApplicationsDialogProps) {
  const navigate = useNavigate()
  const { data: applications, isLoading } = useRoleApplications(roleId)
  const { mutateAsync: reviewApp, isPending } = useReviewApplication(
    roleId,
    projectId,
  )
  const { mutateAsync: rankApps, isPending: isRanking } =
    useRankApplications(roleId)

  const [rejectionApp, setRejectionApp] = useState<ProjectApplication | null>(
    null,
  )
  const [selectedStatus, setSelectedStatus] = useState<
    ApplicationStatus | "ALL"
  >("PENDING")
  const [rankings, setRankings] = useState<ApplicantRankingDetail[] | null>(
    null,
  )
  const [expandedAppId, setExpandedAppId] = useState<number | null>(null)

  const handleStatusChange = async (
    app: ProjectApplication,
    newStatus: ApplicationReviewStatus,
  ) => {
    if (newStatus === "REJECTED") {
      setRejectionApp(app)
      return
    }

    const toastId = toast.loading(
      `Updating status to ${APPLICATION_STATUS_LABELS[newStatus]}...`,
    )
    try {
      await reviewApp({
        applicationId: app.id,
        payload: { status: newStatus },
      })
      toast.success(`Status updated successfully`, { id: toastId })
      setRankings(null) // Clear stale AI rankings
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to update status", {
        id: toastId,
      })
    }
  }

  const handleRejection = async (data: RejectionData) => {
    if (!rejectionApp) return
    const toastId = toast.loading("Rejecting application...")
    try {
      await reviewApp({
        applicationId: rejectionApp.id,
        payload: {
          status: "REJECTED",
          rejection_category: data.category,
          internal_notes: data.notes,
        },
      })
      toast.success("Application rejected", { id: toastId })
      setRejectionApp(null)
      setRankings(null) // Clear stale AI rankings
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to reject", {
        id: toastId,
      })
    }
  }

  const handleRankApplications = async () => {
    const toastId = toast.loading("Running AI analysis...")
    try {
      const result = await rankApps()
      setRankings(result.rankings)
      toast.success("AI ranking complete", { id: toastId })
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "AI analysis failed", {
        id: toastId,
      })
    }
  }

  const grouped = useMemo(() => {
    const acc = {} as Record<ApplicationStatus, ProjectApplication[]>
    APPLICATION_STATUS_ORDER.forEach((status) => {
      acc[status as ApplicationStatus] = []
    })

    if (applications) {
      applications.forEach((app) => {
        if (acc[app.status]) {
          acc[app.status].push(app)
        }
      })
    }
    return acc
  }, [applications])

  const selectedApplications = useMemo(() => {
    const base =
      selectedStatus === "ALL"
        ? (applications ?? [])
        : (grouped[selectedStatus] ?? [])

    if (!rankings || rankings.length === 0) return base

    // Build a score map for sorting
    const scoreMap = new Map(
      rankings.map((r) => [r.application_id, r.match_score]),
    )

    return [...base].sort((a, b) => {
      const scoreA = scoreMap.get(a.id) ?? -1
      const scoreB = scoreMap.get(b.id) ?? -1
      return scoreB - scoreA
    })
  }, [applications, grouped, selectedStatus, rankings])

  const rankingsMap = useMemo(() => {
    if (!rankings) return null
    return new Map(rankings.map((r) => [r.application_id, r]))
  }, [rankings])

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Applications"
      description={`Reviewing applicants for "${roleTitle}"`}
      className="sm:max-w-4xl"
    >
      <div className="w-full flex-1 pt-2 pb-4">
        {isLoading ? (
          <div className="flex w-full flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        ) : applications && applications.length > 0 ? (
          <div className="flex flex-col gap-4">
            <div className="bg-muted/30 border-border flex items-center justify-between rounded-lg border px-3 py-2">
              <Select
                value={selectedStatus}
                onValueChange={(value) =>
                  setSelectedStatus(value as ApplicationStatus | "ALL")
                }
              >
                <SelectTrigger className="bg-background h-9 w-60">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">
                    All stages ({applications.length})
                  </SelectItem>
                  {APPLICATION_STATUS_ORDER.map((status) => (
                    <SelectItem key={status} value={status}>
                      {APPLICATION_STATUS_LABELS[status]} (
                      {grouped[status as ApplicationStatus]?.length ?? 0})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="h-9 gap-2 text-sm"
                disabled={!applications.length || isRanking}
                onClick={handleRankApplications}
              >
                <Magicpen size="16" variant="Outline" color="currentColor" />
                {isRanking ? "Analyzing..." : "Rank with AI"}
              </Button>
            </div>

            {selectedApplications.length === 0 ? (
              <div className="text-muted-foreground flex h-28 items-center justify-center rounded-lg border border-dashed text-sm">
                No applications in this stage.
              </div>
            ) : (
              <div className="relative flex flex-col gap-3">
                {isRanking && (
                  <div className="bg-background/80 absolute inset-0 z-10 flex items-center justify-center rounded-lg backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-2">
                      <div className="border-primary h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
                      <span className="text-muted-foreground text-sm font-medium">
                        AI is analyzing applicants...
                      </span>
                    </div>
                  </div>
                )}
                {selectedApplications.map((app) => {
                  const isTerminal =
                    app.status === "APPROVED" ||
                    app.status === "ASSIGNED" ||
                    app.status === "REJECTED" ||
                    app.status === "WITHDRAWN"

                  const ranking = rankingsMap?.get(app.id)
                  const isExpanded = expandedAppId === app.id

                  return (
                    <div
                      key={app.id}
                      className="bg-card border-border hover:bg-muted/30 flex flex-col rounded-xl border transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4 p-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-10 w-10 shrink-0">
                            <UserAvatar
                              imageUrl={app.collaborator.image_url}
                              firstName={app.collaborator.first_name}
                              lastName={app.collaborator.last_name}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">
                              {app.collaborator.first_name}{" "}
                              {app.collaborator.last_name}
                            </div>
                            <div className="text-muted-foreground truncate text-xs">
                              {app.collaborator.current_position_title ??
                                "No current position"}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {ranking && (
                            <Badge
                              variant={
                                ranking.match_score >= 80
                                  ? "default"
                                  : ranking.match_score >= 50
                                    ? "secondary"
                                    : "destructive"
                              }
                              className="tabular-nums"
                            >
                              {ranking.match_score}%
                            </Badge>
                          )}

                          <div className="text-muted-foreground hidden shrink-0 text-sm md:block">
                            {format(new Date(app.applied_at), "PP")}
                          </div>

                          <Badge variant="secondary">
                            {APPLICATION_STATUS_LABELS[app.status]}
                          </Badge>

                          {ranking && (
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() =>
                                setExpandedAppId(isExpanded ? null : app.id)
                              }
                            >
                              {isExpanded ? (
                                <ArrowUp2
                                  size="16"
                                  variant="Outline"
                                  color="currentColor"
                                />
                              ) : (
                                <ArrowDown2
                                  size="16"
                                  variant="Outline"
                                  color="currentColor"
                                />
                              )}
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            className="h-9"
                            onClick={() =>
                              navigate({
                                to: `/talent-manager/profiles/${app.collaborator.id}`,
                              })
                            }
                          >
                            View profile
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-9 w-9 p-0">
                                <span className="sr-only">Open actions</span>
                                <More
                                  size="16"
                                  variant="Outline"
                                  color="currentColor"
                                />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate({
                                    to: `/talent-manager/profiles/${app.collaborator.id}`,
                                  })
                                }
                              >
                                <User
                                  size="16"
                                  variant="Outline"
                                  color="currentColor"
                                  className="mr-2"
                                />
                                View Candidate Profile
                              </DropdownMenuItem>

                              {!isTerminal && (
                                <>
                                  <DropdownMenuSeparator />
                                  {app.status === "PENDING" && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusChange(app, "UNDER_REVIEW")
                                      }
                                    >
                                      <SearchStatus1
                                        size="16"
                                        variant="Outline"
                                        color="currentColor"
                                        className="mr-2"
                                      />
                                      Start Review
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem
                                    className="text-green-600"
                                    onClick={() =>
                                      handleStatusChange(app, "APPROVED")
                                    }
                                  >
                                    <TickCircle
                                      size="16"
                                      variant="Outline"
                                      color="currentColor"
                                      className="mr-2"
                                    />
                                    Approve & Assign
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() =>
                                      handleStatusChange(app, "REJECTED")
                                    }
                                  >
                                    <CloseCircle
                                      size="16"
                                      variant="Outline"
                                      color="currentColor"
                                      className="mr-2"
                                    />
                                    Reject Candidate
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      {/* AI Ranking Details — Expandable */}
                      {ranking && isExpanded && (
                        <div className="border-border border-t px-4 py-3">
                          <p className="text-muted-foreground text-sm italic">
                            {ranking.justification}
                          </p>
                          {ranking.missing_critical_skills.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <span className="text-muted-foreground text-xs font-medium">
                                Missing:
                              </span>
                              {ranking.missing_critical_skills.map((skill) => (
                                <Badge
                                  key={skill}
                                  variant="outline"
                                  className="text-destructive border-destructive/30 text-xs"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-muted mb-3 flex h-12 w-12 items-center justify-center rounded-full">
              <ArchiveBook
                size="24"
                variant="Outline"
                color="currentColor"
                className="text-muted-foreground"
              />
            </div>
            <p className="text-muted-foreground text-sm">No applications yet</p>
          </div>
        )}
      </div>

      {rejectionApp && (
        <RejectionDialog
          open={!!rejectionApp}
          onOpenChange={(open) => !open && setRejectionApp(null)}
          onConfirm={handleRejection}
          isLoading={isPending}
        />
      )}
    </BaseDialog>
  )
}
