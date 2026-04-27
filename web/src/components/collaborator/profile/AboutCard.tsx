import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Briefcase, Pencil, ArrowRightLeft, UserCheck } from "lucide-react"
import { EditAboutDialog } from "./EditAboutDialog"
import ProfileSectionCard from "./ProfileSectionCard"
import { useUpdateCollaboratorProfile } from "@/hooks/query/collaborator/useCollaborator"
import type { Collaborator } from "@/types/collaborator"
import { MOBILITY_STATUS_LABELS } from "@/types/collaborator"
import { UserAvatar } from "@/components/global/UserAvatar"

type AboutCardProps = {
  collaborator: Collaborator
}

export function AboutCard({ collaborator }: AboutCardProps) {
  const [aboutOpen, setAboutOpen] = useState(false)
  const updateCollaboratorProfile = useUpdateCollaboratorProfile()

  return (
    <ProfileSectionCard className="relative space-y-3">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 h-7 w-7"
        onClick={() => setAboutOpen(true)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>

      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        About
      </p>

      {collaborator.bio ? (
        <p className="text-foreground text-sm leading-relaxed">
          {collaborator.bio}
        </p>
      ) : (
        <p className="text-muted-foreground text-sm italic">No bio yet</p>
      )}

      {collaborator.years_of_experience != null && (
        <div className="flex items-center gap-3 pt-1">
          <Briefcase className="text-muted-foreground h-4 w-4 shrink-0" />
          <div>
            <p className="text-muted-foreground text-xs">Experience</p>
            <p className="text-sm font-medium">
              {collaborator.years_of_experience} years
            </p>
          </div>
        </div>
      )}

      {collaborator.mobility_status && (
        <div className="flex items-center gap-3 pt-1">
          <ArrowRightLeft className="text-muted-foreground h-4 w-4 shrink-0" />
          <div>
            <p className="text-muted-foreground text-xs">Mobility</p>
            <p className="text-sm font-medium">
              {MOBILITY_STATUS_LABELS[collaborator.mobility_status]}
            </p>
          </div>
        </div>
      )}

      {collaborator.manager && (
        <div className="flex items-center gap-3 pt-1">
          <UserCheck className="text-muted-foreground h-4 w-4 shrink-0" />
          <div className="flex items-center gap-2">
            <div className="h-9 w-9">
              <UserAvatar
                imageUrl={collaborator.manager.image_url}
                firstName={collaborator.manager.first_name}
                lastName={collaborator.manager.last_name}
              />
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Manager</p>
              <p className="text-sm font-medium">
                {collaborator.manager.first_name || "New Manager"}{" "}
                {collaborator.manager.last_name || ""}
              </p>
            </div>
          </div>
        </div>
      )}

      <EditAboutDialog
        mode="update"
        open={aboutOpen}
        onOpenChange={setAboutOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateCollaboratorProfile.mutateAsync(data)}
      />
    </ProfileSectionCard>
  )
}
