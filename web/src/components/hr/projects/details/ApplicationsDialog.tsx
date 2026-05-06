import { ArchiveBook, More, User } from "iconsax-react"
import { useMemo, useState } from "react"
import { toast } from "react-hot-toast"

import { CandidateProfileDialog } from "@/components/hr/collaborators/CandidateProfileDialog"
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
import { useReviewApplication } from "@/hooks/mutations/hr/useProjectMutations"
import { useRoleApplications } from "@/hooks/query/hr/useProjects"
import type {
  ApplicationReviewStatus,
  ApplicationStatus,
  Project,
  ProjectApplication,
} from "@/types/project"
import { format } from "date-fns"
import { RejectionDialog, type RejectionData } from "./RejectionDialog"

import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ORDER,
} from "@/config/constants"
import type { Collaborator } from "@/types/collaborator"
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
  const { data: applications, isLoading } = useRoleApplications(roleId)
  const { mutateAsync: reviewApp, isPending } = useReviewApplication(
    roleId,
    projectId,
  )

  const [profileId, setProfileId] = useState<Collaborator["id"] | null>(null)
  const [rejectionApp, setRejectionApp] = useState<ProjectApplication | null>(
    null,
  )
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | "ALL">(
    "PENDING",
  )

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
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to reject", {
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
    if (selectedStatus === "ALL") return applications ?? []
    return grouped[selectedStatus] ?? []
  }, [applications, grouped, selectedStatus])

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
                <SelectTrigger className="h-9 w-60 bg-background">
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
            </div>

            {selectedApplications.length === 0 ? (
              <div className="text-muted-foreground flex h-28 items-center justify-center rounded-lg border border-dashed text-sm">
                No applications in this stage.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {selectedApplications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-card border-border hover:bg-muted/30 flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-10 w-10 shrink-0">
                        <UserAvatar
                          imageUrl={app.collaborator.image_url}
                          firstName={app.collaborator.first_name}
                          lastName={app.collaborator.last_name}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">
                          {app.collaborator.first_name}{" "}
                          {app.collaborator.last_name}
                        </div>
                        <div className="text-muted-foreground truncate text-xs">
                          {app.collaborator.current_position_title ??
                            "No current position"}
                        </div>
                      </div>
                    </div>

                    <div className="text-muted-foreground hidden shrink-0 text-sm md:block">
                      {format(new Date(app.applied_at), "PP")}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="secondary">
                        {APPLICATION_STATUS_LABELS[app.status]}
                      </Badge>
                      <Button
                        variant="outline"
                        className="h-9"
                        onClick={() => setProfileId(app.collaborator.id)}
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
                            onClick={() => setProfileId(app.collaborator.id)}
                          >
                            <User
                              size="16"
                              variant="Outline"
                              color="currentColor"
                              className="mr-2"
                            />
                            View Candidate Profile
                          </DropdownMenuItem>

                          {app.status !== "ACCEPTED" &&
                            app.status !== "REJECTED" &&
                            app.status !== "WITHDRAWN" && (
                              <>
                                <DropdownMenuSeparator />
                                {app.status === "PENDING" && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(app, "REVIEWING")
                                    }
                                  >
                                    Move to Reviewing
                                  </DropdownMenuItem>
                                )}
                                {(app.status === "PENDING" ||
                                  app.status === "REVIEWING") && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(
                                        app,
                                        "INTERVIEWING",
                                      )
                                    }
                                  >
                                    Move to Interviewing
                                  </DropdownMenuItem>
                                )}
                                {(app.status === "INTERVIEWING" ||
                                  app.status === "REVIEWING") && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      handleStatusChange(
                                        app,
                                        "OFFER_EXTENDED",
                                      )
                                    }
                                  >
                                    Extend Offer
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  className="text-green-600"
                                  onClick={() =>
                                    handleStatusChange(app, "ACCEPTED")
                                  }
                                >
                                  Accept Candidate
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() =>
                                    handleStatusChange(app, "REJECTED")
                                  }
                                >
                                  Reject Candidate
                                </DropdownMenuItem>
                              </>
                            )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="bg-muted mb-3 flex h-12 w-12 items-center justify-center rounded-full">
              <ArchiveBook size="24" variant="Outline" color="currentColor" className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">No applications yet</p>
          </div>
        )}
      </div>

      <CandidateProfileDialog
        collaboratorId={profileId}
        open={!!profileId}
        onOpenChange={(open) => !open && setProfileId(null)}
      />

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
