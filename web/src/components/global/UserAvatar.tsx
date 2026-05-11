import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getFileUrl } from "@/lib/file-url"
import { cn } from "@/lib/utils"

type UserAvatarProps = {
  imageUrl?: string | null
  firstName?: string | null
  lastName?: string | null
  className?: string
}

export function UserAvatar({
  imageUrl,
  firstName,
  lastName,
  className,
}: UserAvatarProps) {
  const f = firstName?.trim()?.[0] || ""
  const l = lastName?.trim()?.[0] || ""
  const initials = (f + l).toUpperCase() || "U"

  return (
    <Avatar className={cn("h-full w-full shrink-0", className)}>
      <AvatarImage
        src={getFileUrl(imageUrl)}
        alt={initials}
        className="object-cover"
      />
      <AvatarFallback className="bg-primary/10 text-primary m-auto flex items-center justify-center leading-none font-medium uppercase text-[length:inherit]">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
