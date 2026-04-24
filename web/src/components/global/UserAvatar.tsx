import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getFileUrl } from "@/lib/file-url"

type UserAvatarProps = {
  imageUrl?: string | null
  firstName?: string | null
  lastName?: string | null
}

export function UserAvatar({ imageUrl, firstName, lastName }: UserAvatarProps) {
  const f = firstName?.trim()?.[0] || ""
  const l = lastName?.trim()?.[0] || ""
  const initials = (f + l).toUpperCase() || "U"

  return (
    <Avatar className="h-full w-full shrink-0">
      <AvatarImage
        src={getFileUrl(imageUrl)}
        alt={initials}
        className="object-cover"
      />
      <AvatarFallback className="bg-primary/10 text-primary m-auto flex items-center justify-center text-xs leading-none font-medium uppercase">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
