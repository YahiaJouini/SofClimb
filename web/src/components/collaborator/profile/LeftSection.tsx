import { useState } from "react"
import { useCollaborator, useUpdateCollaboratorProfile, useUpdateContactInfo } from "@/hooks/query/collaborator/useCollaborator"
import { useUpdateUser } from "@/hooks/query/useUser"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  Pencil,
} from "lucide-react"

import { EditProfileDialog } from "./EditProfileDialog"
import { EditAboutDialog } from "./EditAboutDialog"
import { EditContactDialog } from "./EditContactDialog"

export function LeftSection() {
  const { data: collaborator, isLoading, isError } = useCollaborator()
  const updateUser = useUpdateUser()
  const updateCollaboratorProfile = useUpdateCollaboratorProfile()
  const updateContactInfo = useUpdateContactInfo()

  const [profileOpen, setProfileOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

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

      {/* Avatar + Name + Role */}
      <div className="bg-card text-card-foreground relative flex flex-col items-center gap-3 rounded-xl border p-6 shadow-sm">
        <EditButton onClick={() => setProfileOpen(true)} />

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

      {/* Bio + Experience */}
      <div className="bg-card relative space-y-3 rounded-xl border p-4 shadow-sm">
        <EditButton onClick={() => setAboutOpen(true)} />

        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          About
        </p>

        {collaborator.bio ? (
          <p className="text-foreground text-sm leading-relaxed">
            {collaborator.bio}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm italic">No bio yet</p>
        )}

        {collaborator.years_of_experience != null && (
          <div className="flex items-center gap-3 pt-1">
            <Briefcase className="text-muted-foreground h-4 w-4 shrink-0" />
            <div>
              <p className="text-muted-foreground text-xs">Experience</p>
              <p className="text-sm font-medium">
                {collaborator.years_of_experience} years
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Contact & Links */}
      <div className="bg-card relative space-y-3 rounded-xl border p-4 shadow-sm">
        <EditButton onClick={() => setContactOpen(true)} />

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

      {/* Dialogs */}
      <EditProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateUser.mutateAsync(data)}
      />
      <EditAboutDialog
        open={aboutOpen}
        onOpenChange={setAboutOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateCollaboratorProfile.mutateAsync(data)}
      />
      <EditContactDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateContactInfo.mutateAsync(data)}
      />
    </div>
  )
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="absolute top-3 right-3 h-7 w-7"
      onClick={onClick}
    >
      <Pencil className="h-3.5 w-3.5" />
    </Button>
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
