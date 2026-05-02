import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Briefcase, Edit2, ArrowSwapHorizontal, UserTick } from "iconsax-react"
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
    <ProfileSectionCard className="group relative flex flex-col space-y-5 p-6">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 h-8 w-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        onClick={() => setAboutOpen(true)}
      >
        <Edit2 size="18" variant="Outline" color="currentColor" />
      </Button>

      <h3 className="text-muted-foreground text-xs font-bold tracking-widest uppercase">
        About
      </h3>

      {collaborator.bio ? (
        <p className="text-foreground/90 text-sm leading-relaxed">
          {collaborator.bio}
        </p>
      ) : (
        <p className="text-muted-foreground text-sm italic">No bio yet</p>
      )}

      <div className="flex flex-col gap-4 pt-2">
        {collaborator.years_of_experience != null && (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
              <Briefcase size="18" variant="Outline" color="currentColor" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Experience</p>
              <p className="text-foreground text-sm font-semibold">
                {collaborator.years_of_experience} years
              </p>
            </div>
          </div>
        )}

        {collaborator.mobility_status && (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
              <ArrowSwapHorizontal size="18" variant="Outline" color="currentColor" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Mobility</p>
              <p className="text-foreground text-sm font-semibold">
                {MOBILITY_STATUS_LABELS[collaborator.mobility_status]}
              </p>
            </div>
          </div>
        )}

        {collaborator.manager && (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
              <UserTick size="18" variant="Outline" color="currentColor" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-medium">Manager</p>
              <div className="mt-0.5 flex items-center gap-2">
                <div className="h-5 w-5">
                  <UserAvatar
                    imageUrl={collaborator.manager.image_url}
                    firstName={collaborator.manager.first_name}
                    lastName={collaborator.manager.last_name}
                  />
                </div>
                <p className="text-foreground text-sm font-semibold">
                  {collaborator.manager.first_name || "New Manager"}{" "}
                  {collaborator.manager.last_name || ""}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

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
