import { format } from "date-fns"
import {
  Calendar,
  User,
  DocumentText,
  TickCircle,
  Danger,
  Clock,
  ArrowRight2,
  Task,
} from "iconsax-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Badge } from "@/components/ui/badge"
import { APPLICATION_STATUS_VARIANT, APPLICATION_STATUS_LABELS } from "@/config/constants"
import type { MyApplication } from "@/types/collaborator/project"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  CollaboratorPreviewDialog,
  useCollaboratorPreview,
} from "@/components/global/CollaboratorPreviewDialog"

type Props = {
  application: MyApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApplicationDetailsDialog({
  application,
  open,
  onOpenChange,
}: Props) {
  const { previewDialogProps, openPreview } = useCollaboratorPreview()

  if (!application) return null

  const status = application.status
  const isRejected = status === "REJECTED"
  const isApproved = status === "APPROVED" || status === "ASSIGNED"
  const isReviewed = !!application.reviewed_at

  return (
    <>
      <BaseDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Application Details"
        className="sm:max-w-lg"
      >
        <div className="flex flex-col gap-6 pt-2 pb-4">
          {/* Status Header */}
          <div className="bg-muted/30 flex items-center justify-between rounded-xl border border-dashed p-4">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                Current Status
              </span>
              <Badge
                variant={APPLICATION_STATUS_VARIANT[status] ?? "outline"}
                className="w-fit px-3 py-1 text-sm font-bold"
              >
                {APPLICATION_STATUS_LABELS[status] ?? status}
              </Badge>
            </div>
            <div className="bg-background text-primary flex h-10 w-10 items-center justify-center rounded-full border shadow-sm">
              {status === "ASSIGNED" ? (
                <Task size="24" variant="Bold" color="currentColor" className="text-primary" />
              ) : isApproved ? (
                <TickCircle size="24" variant="Bold" color="currentColor" className="text-green-500" />
              ) : isRejected ? (
                <Danger size="24" variant="Bold" color="currentColor" className="text-destructive" />
              ) : (
                <Clock size="24" variant="Outline" color="currentColor" />
              )}
            </div>
          </div>

          {/* Project & Role Info */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <DocumentText size="16" variant="Outline" color="currentColor" className="text-primary" />
              <h4 className="text-foreground text-xs font-bold tracking-widest uppercase">
                Position Information
              </h4>
            </div>

            <div className="bg-muted/10 grid grid-cols-1 gap-4 rounded-xl border p-4">
              <div>
                <p className="text-muted-foreground mb-1 text-[10px] font-bold tracking-widest uppercase">
                  Project
                </p>
                <p className="text-foreground leading-tight font-semibold">
                  {application.project_name}
                </p>
              </div>
              <div className="text-muted-foreground flex items-center gap-2">
                <ArrowRight2 size="12" variant="Outline" color="currentColor" />
                <div>
                  <p className="text-muted-foreground mb-1 text-[10px] font-bold tracking-widest uppercase">
                    Role
                  </p>
                  <p className="text-foreground/90 font-medium">
                    {application.role_title}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Project Context: Lead + Team */}
          {(application.lead || application.team_members.length > 0) && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <User size="16" variant="Outline" color="currentColor" className="text-primary" />
                <h4 className="text-foreground text-xs font-bold tracking-widest uppercase">
                  Project Team
                </h4>
              </div>

              <div className="space-y-3">
                {/* Lead */}
                {application.lead && (
                  <button
                    type="button"
                    onClick={() => openPreview(application.lead!.id)}
                    className="bg-primary/5 border-primary/10 hover:bg-primary/10 flex w-full items-center gap-3 rounded-lg border p-3 transition-colors cursor-pointer"
                  >
                    <UserAvatar
                      imageUrl={application.lead.image_url}
                      firstName={application.lead.first_name}
                      lastName={application.lead.last_name}
                      className="h-9 w-9"
                    />
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-foreground text-sm font-semibold truncate">
                        {application.lead.first_name} {application.lead.last_name}
                      </p>
                      <p className="text-primary/70 text-[10px] font-bold tracking-widest uppercase">
                        Project Lead
                      </p>
                    </div>
                  </button>
                )}

                {/* Team Members */}
                {application.team_members.length > 0 && (
                  <div className="bg-muted/10 border-border/50 rounded-lg border p-3">
                    <p className="text-muted-foreground mb-2 text-[10px] font-bold tracking-widest uppercase">
                      Assigned Members ({application.team_members.length})
                    </p>
                    <div className="flex flex-col gap-2">
                      {application.team_members.map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => openPreview(member.id)}
                          className="hover:bg-muted/40 flex items-center gap-2.5 rounded-lg p-1.5 transition-colors cursor-pointer"
                        >
                          <UserAvatar
                            imageUrl={member.image_url}
                            firstName={member.first_name}
                            lastName={member.last_name}
                            className="h-7 w-7"
                          />
                          <div className="min-w-0 text-left">
                            <p className="text-foreground text-xs font-medium truncate">
                              {member.first_name} {member.last_name}
                            </p>
                            <p className="text-muted-foreground text-[10px] truncate">
                              {member.role_title}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Timeline */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar size="16" variant="Outline" color="currentColor" className="text-primary" />
              <h4 className="text-foreground text-xs font-bold tracking-widest uppercase">
                Application Timeline
              </h4>
            </div>

            <div className="space-y-3 px-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Submitted on</span>
                <span className="font-medium tabular-nums">
                  {format(new Date(application.applied_at), "PPP")}
                </span>
              </div>
              {isReviewed && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Reviewed on</span>
                  <span className="font-medium tabular-nums">
                    {format(new Date(application.reviewed_at!), "PPP")}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Feedback / Reviewer */}
          {isReviewed && (
            <section className="space-y-4 border-t pt-2">
              <div className="flex items-center gap-2">
                <User size="16" variant="Outline" color="currentColor" className="text-primary" />
                <h4 className="text-foreground text-xs font-bold tracking-widest uppercase">
                  Review Feedback
                </h4>
              </div>

              <div className="space-y-4">
                {application.reviewed_by && (
                  <button
                    type="button"
                    onClick={() => openPreview(application.reviewed_by!.id)}
                    className="bg-muted/20 border-border/50 hover:bg-muted/40 flex w-full items-center gap-3 rounded-lg border p-3 transition-colors cursor-pointer"
                  >
                    <UserAvatar
                      imageUrl={application.reviewed_by.image_url}
                      firstName={application.reviewed_by.first_name}
                      lastName={application.reviewed_by.last_name}
                      className="h-9 w-9 border shadow-sm"
                    />
                    <div className="flex flex-col text-left">
                      <span className="text-muted-foreground mb-1 text-[10px] leading-none font-bold tracking-widest uppercase">
                        Reviewed By
                      </span>
                      <span className="text-sm font-semibold">
                        {application.reviewed_by.first_name}{" "}
                        {application.reviewed_by.last_name}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="ml-auto h-5 text-[10px] font-bold tracking-tighter uppercase"
                    >
                      {application.reviewed_by.system_role}
                    </Badge>
                  </button>
                )}

                {isRejected && application.rejection_reason && (
                  <div className="bg-destructive/5 border-destructive/20 rounded-xl border p-4">
                    <p className="text-destructive mb-2 text-[10px] font-bold tracking-widest uppercase">
                      Rejection Reason
                    </p>
                    <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap italic">
                      "{application.rejection_reason.replace(/_/g, " ")}"
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </BaseDialog>

      <CollaboratorPreviewDialog {...previewDialogProps} />
    </>
  )
}
