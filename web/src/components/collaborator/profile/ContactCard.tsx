import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Mail, Phone, MapPin, Linkedin, Github, Pencil } from "lucide-react"
import { EditContactDialog } from "./EditContactDialog"
import ProfileSectionCard from "./ProfileSectionCard"
import { useUpdateContactInfo } from "@/hooks/query/collaborator/useCollaborator"
import type { Collaborator } from "@/types/collaborator"

type ContactCardProps = {
  collaborator: Collaborator
}

export function ContactCard({ collaborator }: ContactCardProps) {
  const [contactOpen, setContactOpen] = useState(false)
  const updateContactInfo = useUpdateContactInfo()

  const location = [
    collaborator.street,
    collaborator.city,
    collaborator.country,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <ProfileSectionCard className="relative space-y-3">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-3 right-3 h-7 w-7"
        onClick={() => setContactOpen(true)}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>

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

      <EditContactDialog
        mode="update"
        open={contactOpen}
        onOpenChange={setContactOpen}
        defaultValues={collaborator}
        onUpdate={(data) => updateContactInfo.mutateAsync(data)}
      />
    </ProfileSectionCard>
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
