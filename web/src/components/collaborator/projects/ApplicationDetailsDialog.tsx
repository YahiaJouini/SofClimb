import { format } from "date-fns"
import { Calendar, User, FileText, CheckCircle2, AlertCircle, Clock, ArrowRight } from "lucide-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Badge } from "@/components/ui/badge"
import { APPLICATION_STATUS_VARIANT } from "@/config/constants"
import type { MyApplication } from "@/types/collaborator/project"
import { UserAvatar } from "@/components/global/UserAvatar"

const APPLICATION_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending Review",
  REVIEWING: "In Review",
  INTERVIEWING: "Interviewing",
  OFFER_EXTENDED: "Offer Extended",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

type Props = {
  application: MyApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApplicationDetailsDialog({ application, open, onOpenChange }: Props) {
  if (!application) return null

  const status = application.status
  const isRejected = status === "REJECTED"
  const isAccepted = status === "ACCEPTED"
  const isReviewed = !!application.reviewed_at

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Application Details"
      className="sm:max-w-lg"
    >
      <div className="flex flex-col gap-6 pt-2 pb-4">
        {/* Status Header */}
        <div className="flex items-center justify-between bg-muted/30 p-4 rounded-xl border border-dashed">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current Status</span>
            <Badge 
              variant={APPLICATION_STATUS_VARIANT[status] ?? "outline"}
              className="w-fit px-3 py-1 text-sm font-bold"
            >
              {APPLICATION_STATUS_LABELS[status] ?? status}
            </Badge>
          </div>
          <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center border shadow-sm text-primary">
            {isAccepted ? <CheckCircle2 className="h-6 w-6 text-green-500" /> : 
             isRejected ? <AlertCircle className="h-6 w-6 text-destructive" /> : 
             <Clock className="h-6 w-6" />}
          </div>
        </div>

        {/* Project & Role Info */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">Position Information</h4>
          </div>
          
          <div className="grid grid-cols-1 gap-4 bg-muted/10 p-4 rounded-xl border">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Project</p>
              <p className="font-semibold text-foreground leading-tight">{application.project_name}</p>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
                <ArrowRight className="h-3 w-3" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Role</p>
                  <p className="font-medium text-foreground/90">{application.role_title}</p>
                </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">Application Timeline</h4>
          </div>
          
          <div className="space-y-3 px-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Submitted on</span>
              <span className="font-medium tabular-nums">{format(new Date(application.applied_at), "PPP")}</span>
            </div>
            {isReviewed && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Reviewed on</span>
                <span className="font-medium tabular-nums">{format(new Date(application.reviewed_at!), "PPP")}</span>
              </div>
            )}
          </div>
        </section>

        {/* Feedback / Reviewer */}
        {isReviewed && (
          <section className="space-y-4 pt-2 border-t">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <h4 className="text-xs font-bold uppercase tracking-widest text-foreground">Review Feedback</h4>
            </div>

            <div className="space-y-4">
              {application.reviewed_by && (
                <div className="flex items-center gap-3 bg-muted/20 p-3 rounded-lg border border-border/50">
                  <UserAvatar 
                    imageUrl={application.reviewed_by.image_url} 
                    firstName={application.reviewed_by.first_name} 
                    lastName={application.reviewed_by.last_name}
                    className="h-9 w-9 border shadow-sm"
                  />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-none mb-1">Reviewed By</span>
                    <span className="text-sm font-semibold">
                      {application.reviewed_by.first_name} {application.reviewed_by.last_name}
                    </span>
                  </div>
                  <Badge variant="outline" className="ml-auto text-[10px] uppercase font-bold tracking-tighter h-5">
                    {application.reviewed_by.system_role}
                  </Badge>
                </div>
              )}

              {isRejected && application.rejection_reason && (
                <div className="bg-destructive/5 border border-destructive/20 p-4 rounded-xl">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-destructive mb-2">Rejection Reason</p>
                  <p className="text-sm text-foreground/90 leading-relaxed italic whitespace-pre-wrap">
                    "{application.rejection_reason.replace(/_/g, ' ')}"
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </BaseDialog>
  )
}
