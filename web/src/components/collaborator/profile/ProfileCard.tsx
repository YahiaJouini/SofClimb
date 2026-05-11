import { useState } from "react"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit2, Eye, EyeSlash } from "iconsax-react"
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

      <div className="space-y-1.5 text-center">
        <h3 className="text-xl font-bold tracking-tight">
          {collaborator.first_name} {collaborator.last_name}
        </h3>
        <p className="text-muted-foreground text-sm font-medium capitalize tracking-wide">
          {collaborator.system_role.toLowerCase()}
        </p>
      </div>

      <Badge
        variant={collaborator.is_public ? "default" : "secondary"}
        className="gap-1.5 px-3 py-1 text-xs font-semibold"
      >
        {collaborator.is_public ? (
          <Eye size="14" variant="Bold" color="currentColor" />
        ) : (
          <EyeSlash size="14" variant="Bold" color="currentColor" />
        )}
        {collaborator.is_public ? "Public Profile" : "Private Profile"}
      </Badge>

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
