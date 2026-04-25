import { useState } from "react"
import { toast } from "react-hot-toast"
import { Inbox } from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { ApplicationReviewCard } from "./ApplicationReviewCard"
import { useRoleApplications } from "@/hooks/query/hr/useProjects"
import { useReviewApplication } from "@/hooks/mutations/hr/useProjectMutations"
import type { Project } from "@/types/hr/project"

type ApplicationsDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleId: number
  roleTitle: string
  projectId: Project["id"]
}

export function ApplicationsDrawer({
  open,
  onOpenChange,
  roleId,
  roleTitle,
  projectId,
}: ApplicationsDrawerProps) {
  const { data: applications, isLoading } = useRoleApplications(roleId)
  const { mutateAsync: reviewApp, isPending } = useReviewApplication(
    roleId,
    projectId,
  )
  const [reviewingId, setReviewingId] = useState<number | null>(null)

  const handleReview = async (
    applicationId: number,
    decision: "ACCEPTED" | "REJECTED",
  ) => {
    setReviewingId(applicationId)
    const toastId = toast.loading(
      decision === "ACCEPTED" ? "Accepting…" : "Rejecting…",
    )
    try {
      await reviewApp({
        applicationId,
        payload: { status: decision },
      })
      toast.success(
        decision === "ACCEPTED"
          ? "Applicant accepted! Role is now fulfilled."
          : "Applicant rejected.",
        { id: toastId },
      )
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to review", {
        id: toastId,
      })
    } finally {
      setReviewingId(null)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Applications</SheetTitle>
          <SheetDescription>
            Reviewing applicants for &ldquo;{roleTitle}&rdquo;
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
          ) : applications && applications.length > 0 ? (
            <div className="flex flex-col gap-3">
              {applications.map((app) => (
                <ApplicationReviewCard
                  key={app.id}
                  application={app}
                  onAccept={() => handleReview(app.id, "ACCEPTED")}
                  onReject={() => handleReview(app.id, "REJECTED")}
                  isLoading={isPending && reviewingId === app.id}
                />
              ))}
            </div>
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
      </SheetContent>
    </Sheet>
  )
}
