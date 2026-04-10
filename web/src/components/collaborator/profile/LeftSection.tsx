import { useCollaborator } from "@/hooks/query/collaborator/useCollaborator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  FileText,
  Briefcase,
  Globe,
  Eye,
  EyeOff,
} from "lucide-react"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading)
    return (
      <div className="flex w-[30%] flex-col gap-4 border-r pr-6 text-sm text-zinc-500">
        Loading profile...
      </div>
    )

  if (isError || !collaborator)
    return (
      <div className="flex w-[30%] flex-col gap-4 border-r pr-6 text-sm text-red-500">
        Something went wrong
      </div>
    )

  const initials = `${collaborator.first_name[0]}${collaborator.last_name[0]}`

  const location = [
    collaborator.street,
    collaborator.city,
    collaborator.country,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="flex w-[30%] flex-col gap-5 border-r pr-6">
      <h2 className="text-xl font-bold tracking-tight">Profile</h2>

      {/* Avatar + Name + Role */}
      <div className="bg-card text-card-foreground flex flex-col items-center gap-3 rounded-xl border p-6 shadow-sm">
        <Avatar className="h-24 w-24">
          <AvatarImage
            src={collaborator.image_url ?? undefined}
            alt={collaborator.first_name}
          />
          <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-1 text-center">
          <h3 className="text-lg font-semibold">
            {collaborator.first_name} {collaborator.last_name}
          </h3>
          <p className="text-muted-foreground text-sm capitalize">
            {collaborator.system_role.toLowerCase()}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <Badge
            variant={collaborator.is_profile_public ? "default" : "secondary"}
            className="gap-1 text-xs"
          >
            {collaborator.is_profile_public ? (
              <Eye className="h-3 w-3" />
            ) : (
              <EyeOff className="h-3 w-3" />
            )}
            {collaborator.is_profile_public
              ? "Public Profile"
              : "Private Profile"}
          </Badge>
        </div>
      </div>

      {/* Bio */}
      {collaborator.bio && (
        <div className="bg-card space-y-1 rounded-xl border p-4 shadow-sm">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            About
          </p>
          <p className="text-foreground text-sm leading-relaxed">
            {collaborator.bio}
          </p>
        </div>
      )}

      {/* Experience */}
      {collaborator.years_of_experience != null && (
        <div className="bg-card flex items-center gap-3 rounded-xl border p-4 shadow-sm">
          <Briefcase className="text-muted-foreground h-4 w-4 shrink-0" />
          <div>
            <p className="text-muted-foreground text-xs">Experience</p>
            <p className="text-sm font-medium">
              {collaborator.years_of_experience} years
            </p>
          </div>
        </div>
      )}

      {/* Contact & Links */}
      <div className="bg-card space-y-3 rounded-xl border p-4 shadow-sm">
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          Contact & Links
        </p>
        <Separator />

        <div className="flex flex-col gap-2.5 text-sm">
          <InfoRow
            icon={<Mail className="h-4 w-4" />}
            value={collaborator.email}
            href={`mailto:${collaborator.email}`}
          />
          <InfoRow
            icon={<Phone className="h-4 w-4" />}
            value={collaborator.phone_number}
          />
          {location && (
            <InfoRow icon={<MapPin className="h-4 w-4" />} value={location} />
          )}
          <InfoRow
            icon={<Linkedin className="h-4 w-4" />}
            value={collaborator.linkedin_url}
            href={collaborator.linkedin_url}
            label="LinkedIn"
          />
          <InfoRow
            icon={<Github className="h-4 w-4" />}
            value={collaborator.github_url}
            href={collaborator.github_url}
            label="GitHub"
          />
        </div>
      </div>

      {/* CV */}
      <div className="bg-card flex items-center justify-between rounded-xl border p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <FileText className="text-muted-foreground h-4 w-4" />
          <div>
            <p className="text-muted-foreground text-xs">CV / Resume</p>
            <p className="text-sm font-medium">
              {collaborator.cv_url ? (
                <a
                  href={collaborator.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-2"
                >
                  View CV
                </a>
              ) : (
                <span className="text-muted-foreground italic">
                  Not uploaded
                </span>
              )}
            </p>
          </div>
        </div>
        <Badge
          variant={collaborator.is_cv_public ? "default" : "secondary"}
          className="gap-1 text-xs"
        >
          {collaborator.is_cv_public ? (
            <Globe className="h-3 w-3" />
          ) : (
            <EyeOff className="h-3 w-3" />
          )}
          {collaborator.is_cv_public ? "Public" : "Private"}
        </Badge>
      </div>
    </div>
  )
}

function InfoRow({
  icon,
  value,
  href,
  label,
}: {
  icon: React.ReactNode
  value: string | null | undefined
  href?: string
  label?: string
}) {
  if (!value) return null

  const displayText = label ?? value

  return (
    <div className="text-muted-foreground flex items-center gap-2.5">
      <span className="shrink-0">{icon}</span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground hover:text-primary truncate underline-offset-2 transition-colors hover:underline"
        >
          {displayText}
        </a>
      ) : (
        <span className="text-foreground truncate">{displayText}</span>
      )}
    </div>
  )
}
