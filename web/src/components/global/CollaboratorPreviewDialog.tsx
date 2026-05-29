import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  Sms,
  Briefcase,
  ExportSquare,
  CloseCircle,
  Award,
  Calendar,
} from "iconsax-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useProfileTiny } from "@/hooks/query/useProfile"
import { useAuthStore } from "@/store/auth"

type Props = {
  collaboratorId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Reusable collaborator preview popup. Shows brief info with footer actions.
 * Fetch is gated by `enabled: open` so no requests fire until the dialog opens.
 */
export function CollaboratorPreviewDialog({
  collaboratorId,
  open,
  onOpenChange,
}: Props) {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const { data: profile, isLoading } = useProfileTiny(collaboratorId, {
    enabled: open && !!collaboratorId,
  })

  const profileRoute =
    user?.system_role === "TALENT_MANAGER"
      ? `/talent-manager/profiles/${collaboratorId}`
      : `/collaborator/profiles/${collaboratorId}`

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Collaborator Preview"
      description="Quick overview of this team member."
      className="lg:max-w-120"
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="gap-1.5"
          >
            <CloseCircle size="16" variant="Outline" color="currentColor" />
            Close
          </Button>
          <Button
            onClick={() => {
              onOpenChange(false)
              navigate({ to: profileRoute })
            }}
            className="gap-1.5"
          >
            <ExportSquare size="16" variant="Outline" color="currentColor" />
            View Full Profile
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className="flex flex-col items-center gap-4 py-6">
          <Skeleton className="h-20 w-20 rounded-full" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
          <div className="mt-2 grid w-full grid-cols-2 gap-3">
            <Skeleton className="h-10 rounded-lg" />
            <Skeleton className="h-10 rounded-lg" />
          </div>
        </div>
      ) : profile ? (
        <div className="flex flex-col items-center gap-5 py-2">
          {/* Avatar + Name */}
          <div className="flex flex-col items-center gap-3">
            <UserAvatar
              imageUrl={profile.image_url}
              firstName={profile.first_name}
              lastName={profile.last_name}
              className="border-primary/10 h-20 w-20 border-2 shadow-sm"
            />
            <div className="text-center">
              <h3 className="text-foreground text-lg font-bold tracking-tight">
                {profile.first_name} {profile.last_name}
              </h3>
              {profile.current_position_title && (
                <div className="text-muted-foreground mt-1 flex items-center justify-center gap-1.5 text-sm">
                  <Briefcase
                    size="14"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary/60 shrink-0"
                  />
                  <span>{profile.current_position_title}</span>
                </div>
              )}
            </div>
          </div>

          {/* Details card */}
          <div className="bg-muted/30 border-border/50 w-full rounded-xl border p-4">
            <div className="grid gap-3">
              {profile.email && (
                <div className="flex items-center gap-2.5 text-sm">
                  <Sms
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary/60 shrink-0"
                  />
                  <span className="text-foreground/80 truncate">
                    {profile.email}
                  </span>
                </div>
              )}
              {profile.years_of_experience != null && (
                <div className="flex items-center gap-2.5 text-sm">
                  <Calendar
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary/60 shrink-0"
                  />
                  <span className="text-foreground/80">
                    {profile.years_of_experience} years experience
                  </span>
                </div>
              )}
              {profile.skills_count != null && profile.skills_count > 0 && (
                <div className="flex items-center gap-2.5 text-sm">
                  <Award
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-primary/60 shrink-0"
                  />
                  <span className="text-foreground/80">
                    {profile.skills_count} skill{profile.skills_count !== 1 ? "s" : ""} registered
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bio snippet */}
          {profile.bio && (
            <div className="bg-muted/20 border-border/40 w-full rounded-xl border p-4">
              <p className="text-foreground/80 line-clamp-3 text-sm leading-relaxed">
                {profile.bio}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-muted-foreground flex-center py-12 text-sm">
          Profile not found.
        </div>
      )}
    </BaseDialog>
  )
}

// ---------------------------------------------------------------------------
// Helper hook: manages preview dialog state for any component
// ---------------------------------------------------------------------------

export function useCollaboratorPreview() {
  const [previewId, setPreviewId] = useState<string | null>(null)

  return {
    previewId,
    isPreviewOpen: previewId !== null,
    openPreview: (id: string) => setPreviewId(id),
    closePreview: () => setPreviewId(null),
    previewDialogProps: {
      collaboratorId: previewId,
      open: previewId !== null,
      onOpenChange: (open: boolean) => !open && setPreviewId(null),
    },
  }
}
