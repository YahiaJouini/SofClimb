import { useState } from "react"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Button } from "@/components/ui/button"
import { Edit2, Briefcase, Building } from "iconsax-react"
import ProfileSectionCard from "./ProfileSectionCard"
import { EditProfileDialog } from "./EditProfileDialog"
import { useUpdateUser } from "@/hooks/query/useUser"
import type { Collaborator } from "@/types/collaborator"

type ProfileCardProps = {
  collaborator: Collaborator
}

export function ProfileCard({ collaborator }: ProfileCardProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const updateUser = useUpdateUser()

  return (
    <ProfileSectionCard className="group relative flex flex-col items-center gap-4 p-6">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 h-8 w-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        onClick={() => setProfileOpen(true)}
      >
        <Edit2 size="18" variant="Outline" color="currentColor" />
      </Button>

      <div className="h-28 w-28 text-3xl">
        <UserAvatar
          imageUrl={collaborator.image_url}
          firstName={collaborator.first_name}
          lastName={collaborator.last_name}
        />
      </div>

      <div className="space-y-3 text-center">
        <h3 className="text-xl font-bold tracking-tight">
          {collaborator.first_name} {collaborator.last_name}
        </h3>
        <div className="text-muted-foreground flex flex-col items-center gap-2 text-sm">
          {collaborator.job_position_title && (
            <span className="flex items-center gap-2">
              <Briefcase
                size="18"
                variant="Bold"
                color="currentColor"
                className="shrink-0"
              />
              {collaborator.job_position_title}
            </span>
          )}
          {collaborator.department_name && (
            <span className="flex items-center gap-2">
              <Building
                size="18"
                variant="Bold"
                color="currentColor"
                className="shrink-0"
              />
              {collaborator.department_name}
            </span>
          )}
        </div>
      </div>

      <EditProfileDialog
        mode="update"
        open={profileOpen}
        onOpenChange={setProfileOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateUser.mutateAsync(data)}
      />
    </ProfileSectionCard>
  )
}
