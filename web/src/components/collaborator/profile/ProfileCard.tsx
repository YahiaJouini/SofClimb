import { useState } from "react"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Pencil } from "lucide-react"
import { EditProfileDialog } from "./EditProfileDialog"
import { useUpdateUser, useUpdatePrivacy } from "@/hooks/query/collaborator/useCollaborator"
import { toast } from "sonner"
import type { Collaborator } from "@/types/collaborator"

type ProfileCardProps = {
  collaborator: Collaborator
}

export function ProfileCard({ collaborator }: ProfileCardProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const updateUser = useUpdateUser()
  const updatePrivacy = useUpdatePrivacy()

  const initials = `${collaborator.first_name[0]}${collaborator.last_name[0]}`

  const handlePrivacyToggle = async () => {
    const toastId = toast.loading("Updating privacy…")
    try {
      await updatePrivacy.mutateAsync(!collaborator.is_profile_public)
      toast.success(
        collaborator.is_profile_public ? "Profile is now private" : "Profile is now public",
        { id: toastId },
      )
    } catch {
      toast.error("Failed to update privacy", { id: toastId })
    }
  }

  return (
    <div className="bg-card text-card-foreground relative flex flex-col items-center gap-3 rounded-xl border p-6 shadow-sm">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 h-7 w-7"
        onClick={() => setProfileOpen(true)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>

      <div className="h-24 w-24">
        <UserAvatar imageUrl={collaborator.image_url} initials={initials} />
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
        variant={collaborator.is_profile_public ? "default" : "secondary"}
        className="cursor-pointer gap-1 text-xs"
        onClick={handlePrivacyToggle}
      >
        {collaborator.is_profile_public ? (
          <Eye className="h-3 w-3" />
        ) : (
          <EyeOff className="h-3 w-3" />
        )}
        {collaborator.is_profile_public ? "Public Profile" : "Private Profile"}
      </Badge>

      <EditProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateUser.mutateAsync(data)}
      />
    </div>
  )
}
