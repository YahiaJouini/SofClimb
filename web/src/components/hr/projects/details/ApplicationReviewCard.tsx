import { UserAvatar } from "@/components/global/UserAvatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle } from "lucide-react"
import type { ProjectApplication } from "@/types/project"

type ApplicationReviewCardProps = {
  application: ProjectApplication
  onAccept: () => void
  onReject: () => void
  isLoading: boolean
}

export function ApplicationReviewCard({
  application,
  onAccept,
  onReject,
  isLoading,
}: ApplicationReviewCardProps) {
  const collab = application.collaborator
  const isPending = application.status === "PENDING"

  return (
    <div className="group border-border bg-card hover:border-border/80 flex items-center gap-4 rounded-xl border p-4 transition-all duration-200 hover:shadow-sm">
      {/* Avatar */}
      <div className="ring-border h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2">
        <UserAvatar
          imageUrl={collab.image_url}
          firstName={collab.first_name}
          lastName={collab.last_name}
        />
      </div>

      {/* Main Info */}
      <div className="min-w-0 flex-1">
        <p className="text-foreground text-sm font-semibold">
          {collab.first_name} {collab.last_name}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {collab.email}
          {collab.current_position_title &&
            ` • ${collab.current_position_title}`}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          Applied{" "}
          {new Date(application.applied_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        {isPending ? (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={onReject}
              disabled={isLoading}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 gap-1.5"
            >
              <XCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Reject</span>
            </Button>
            <Button
              size="sm"
              onClick={onAccept}
              disabled={isLoading}
              className="gap-1.5 bg-green-600 text-white hover:bg-green-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">Accept</span>
            </Button>
          </>
        ) : (
          <Badge
            variant={
              application.status === "ACCEPTED" ? "default" : "destructive"
            }
            className="flex items-center gap-1 text-xs font-semibold"
          >
            {application.status === "ACCEPTED" ? (
              <>
                <CheckCircle2 className="h-3 w-3" />
                Accepted
              </>
            ) : (
              <>
                <XCircle className="h-3 w-3" />
                Rejected
              </>
            )}
          </Badge>
        )}
      </div>
    </div>
  )
}
