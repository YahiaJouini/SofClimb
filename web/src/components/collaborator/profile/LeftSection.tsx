import { useCollaborator } from "@/hooks/queries/collaborator/useCollaborator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Mail, Phone, MapPin, Linkedin, Github,
  FileText, Briefcase, Globe, Eye, EyeOff
} from "lucide-react"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading)
    return (
      <div className="w-[30%] border-r pr-6 flex flex-col gap-4 text-sm text-zinc-500">
        Loading profile...
      </div>
    )

  if (isError || !collaborator)
    return (
      <div className="w-[30%] border-r pr-6 flex flex-col gap-4 text-sm text-red-500">
        Something went wrong
      </div>
    )

  const initials = `${collaborator.first_name[0]}${collaborator.last_name[0]}`

  const location = [collaborator.street, collaborator.city, collaborator.country]
    .filter(Boolean)
    .join(", ")

  return (
    <div className="w-[30%] border-r pr-6 flex flex-col gap-5">
      <h2 className="text-xl font-bold tracking-tight">Profile</h2>

      {/* Avatar + Name + Role */}
      <div className="flex flex-col items-center p-6 border rounded-xl bg-card text-card-foreground shadow-sm gap-3">
        <Avatar className="h-24 w-24">
          <AvatarImage src={collaborator.image_url ?? undefined} alt={collaborator.first_name} />
          <AvatarFallback className="text-2xl bg-primary/10 text-primary font-medium">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="text-center space-y-1">
          <h3 className="font-semibold text-lg">
            {collaborator.first_name} {collaborator.last_name}
          </h3>
          <p className="text-sm text-muted-foreground capitalize">
            {collaborator.system_role.toLowerCase()}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap justify-center">
          <Badge variant={collaborator.is_profile_public ? "default" : "secondary"} className="text-xs gap-1">
            {collaborator.is_profile_public ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            {collaborator.is_profile_public ? "Public Profile" : "Private Profile"}
          </Badge>
        </div>
      </div>

      {/* Bio */}
      {collaborator.bio && (
        <div className="border rounded-xl p-4 bg-card shadow-sm space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">About</p>
          <p className="text-sm text-foreground leading-relaxed">{collaborator.bio}</p>
        </div>
      )}

      {/* Experience */}
      {collaborator.years_of_experience != null && (
        <div className="border rounded-xl p-4 bg-card shadow-sm flex items-center gap-3">
          <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Experience</p>
            <p className="text-sm font-medium">{collaborator.years_of_experience} years</p>
          </div>
        </div>
      )}

      {/* Contact & Links */}
      <div className="border rounded-xl p-4 bg-card shadow-sm space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contact & Links</p>
        <Separator />

        <div className="flex flex-col gap-2.5 text-sm">
          <InfoRow icon={<Mail className="h-4 w-4" />} value={collaborator.email} href={`mailto:${collaborator.email}`} />
          <InfoRow icon={<Phone className="h-4 w-4" />} value={collaborator.phone_number} />
          {location && <InfoRow icon={<MapPin className="h-4 w-4" />} value={location} />}
          <InfoRow icon={<Linkedin className="h-4 w-4" />} value={collaborator.linkedin_url} href={collaborator.linkedin_url} label="LinkedIn" />
          <InfoRow icon={<Github className="h-4 w-4" />} value={collaborator.github_url} href={collaborator.github_url} label="GitHub" />
        </div>
      </div>

      {/* CV */}
      <div className="border rounded-xl p-4 bg-card shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">CV / Resume</p>
            <p className="text-sm font-medium">
              {collaborator.cv_url ? (
                <a href={collaborator.cv_url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                  View CV
                </a>
              ) : (
                <span className="text-muted-foreground italic">Not uploaded</span>
              )}
            </p>
          </div>
        </div>
        <Badge variant={collaborator.is_cv_public ? "default" : "secondary"} className="text-xs gap-1">
          {collaborator.is_cv_public ? <Globe className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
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
    <div className="flex items-center gap-2.5 text-muted-foreground">
      <span className="shrink-0">{icon}</span>
      {href ? (
        
          <a href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground hover:text-primary hover:underline underline-offset-2 truncate transition-colors"
        >
          {displayText}
        </a>
      ) : (
        <span className="text-foreground truncate">{displayText}</span>
      )}
    </div>
  )
}