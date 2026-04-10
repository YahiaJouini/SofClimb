import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getFileUrl } from "@/lib/file-url"

type UserAvatarProps = {
  imageUrl?: string | null
  initials: string
}

export function UserAvatar({ imageUrl, initials }: UserAvatarProps) {
  return (
    <Avatar className="h-full w-full shrink-0">
      <AvatarImage src={getFileUrl(imageUrl)} alt={initials} />
      <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
