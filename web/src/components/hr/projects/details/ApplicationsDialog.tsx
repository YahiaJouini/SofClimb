import { Inbox, MoreHorizontal, User } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "react-hot-toast"

import { CandidateProfileDialog } from "@/components/hr/collaborators/CandidateProfileDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

type ApplicationsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleId: number
  roleTitle: string
  projectId: Project["id"]
}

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[80vh] w-full flex-col overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Applications</DialogTitle>
          <DialogDescription>
            Reviewing applicants for &ldquo;{roleTitle}&rdquo;
          </DialogDescription>
        </DialogHeader>

        <div className="w-full flex-1 py-4">
          {isLoading ? (
            <div className="flex w-full flex-col gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
          ) : applications && applications.length > 0 ? (
            <Tabs defaultValue="PENDING" className="w-full">
              <TabsList className="mb-4 flex w-full justify-start overflow-x-auto">
                {APPLICATION_STATUS_ORDER.map((status) => (
                  <TabsTrigger
                    key={status}
                    value={status}
                    className="flex gap-2"
                  >
                    {APPLICATION_STATUS_LABELS[status]}
                    <Badge
                      variant="secondary"
                      className="ml-1 rounded-full px-2 py-0.5 text-xs"
                    >
                      {grouped[status as ApplicationStatus]?.length ?? 0}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>

              {APPLICATION_STATUS_ORDER.map((status) => (
                <TabsContent key={status} value={status} className="mt-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Applied At</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {grouped[status as ApplicationStatus]?.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="text-muted-foreground h-24 text-center"
                          >
                            No applications in this stage.
                          </TableCell>
                        </TableRow>
                      ) : (
                        grouped[status as ApplicationStatus]?.map((app) => (
                          <TableRow key={app.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {app.collaborator.first_name}{" "}
                                  {app.collaborator.last_name}
                                </span>
                                <span className="text-muted-foreground text-xs">
                                  {app.collaborator.current_position_title ??
                                    "No current position"}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(app.applied_at), "PP")}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0"
                                  >
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setProfileId(app.collaborator.id)
                                    }
                                  >
                                    <User className="mr-2 h-4 w-4" />
                                    View Candidate Profile
                                  </DropdownMenuItem>

                                  {status !== "ACCEPTED" &&
                                    status !== "REJECTED" &&
                                    status !== "WITHDRAWN" && (
                                      <>
                                        <DropdownMenuSeparator />
                                        {status === "PENDING" && (
                                          <DropdownMenuItem
                                            onClick={() =>
                                              handleStatusChange(
                                                app,
                                                "REVIEWING",
                                              )
                                            }
                                          >
                                            Move to Reviewing
                                          </DropdownMenuItem>
                                        )}
                                        {(status === "PENDING" ||
                                          status === "REVIEWING") && (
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
                                        {(status === "INTERVIEWING" ||
                                          status === "REVIEWING") && (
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
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="bg-muted mb-3 flex h-12 w-12 items-center justify-center rounded-full">
                <Inbox className="text-muted-foreground h-6 w-6" />
              </div>
              <p className="text-muted-foreground text-sm">
                No applications yet
              </p>
            </div>
          )}
        </div>
      </DialogContent>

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
    </Dialog>
  )
}
