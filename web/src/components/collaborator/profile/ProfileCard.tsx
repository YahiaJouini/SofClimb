import { useState } from "react"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Pencil } from "lucide-react"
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
    <ProfileSectionCard className="relative flex flex-col items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 h-7 w-7"
        onClick={() => setProfileOpen(true)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>

      <div className="h-24 w-24">
        <UserAvatar
          imageUrl={collaborator.image_url}
          firstName={collaborator.first_name}
          lastName={collaborator.last_name}
        />
      </div>

      <div className="space-y-1 text-center">
        <h3 className="text-lg font-semibold">
          {collaborator.first_name} {collaborator.last_name}
        </h3>
        <p className="text-muted-foreground text-sm capitalize">
          {collaborator.system_role.toLowerCase()}
        </p>
      </div>

      <Badge
        variant={collaborator.is_public ? "default" : "secondary"}
        className="gap-1 text-xs"
      >
        {collaborator.is_public ? (
          <Eye className="h-3 w-3" />
        ) : (
          <EyeOff className="h-3 w-3" />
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
