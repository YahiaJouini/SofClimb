import { useState } from "react"
import { Sms, Call, Location, Link, Code, Edit2 } from "iconsax-react"

import { Button } from "@/components/ui/button"
import { EditContactDialog } from "./EditContactDialog"
import ProfileSectionCard from "./ProfileSectionCard"

import type { Collaborator } from "@/types/collaborator"

type ContactCardProps = {
  collaborator: Collaborator
}

export function ContactCard({ collaborator }: ContactCardProps) {
  const [contactOpen, setContactOpen] = useState(false)

  const location = [
    collaborator.street,
    collaborator.city,
    collaborator.country,
  ]
    .filter(Boolean)
    .join(", ")

  return (
    <ProfileSectionCard className="group relative flex flex-col p-6">
      {/* 
        Action Button: Hidden by default, fades in on card hover. 
        Reduces cognitive load when just reading data.
      */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 h-8 w-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        onClick={() => setContactOpen(true)}
        aria-label="Edit contact info"
      >
        <Edit2 size="18" variant="Outline" color="currentColor" />
      </Button>

      {/* Header */}
      <h3 className="text-muted-foreground mb-5 text-xs font-bold tracking-widest uppercase">
        Contact & Links
      </h3>

      {/* Data List */}
      <div className="flex flex-col gap-1">
        <InfoRow
          icon={<Sms size="18" variant="Outline" color="currentColor" />}
          value={collaborator.email}
          href={`mailto:${collaborator.email}`}
        />
        <InfoRow
          icon={<Call size="18" variant="Outline" color="currentColor" />}
          value={collaborator.phone_number}
        />
        <InfoRow
          icon={<Location size="18" variant="Outline" color="currentColor" />}
          value={location}
        />
        <InfoRow
          icon={<Link size="18" variant="Outline" color="currentColor" />}
          value={collaborator.linkedin_url}
          href={collaborator.linkedin_url}
          label="LinkedIn Profile"
        />
        <InfoRow
          icon={<Code size="18" variant="Outline" color="currentColor" />}
          value={collaborator.github_url}
          href={collaborator.github_url}
          label="GitHub Profile"
        />
      </div>

      <EditContactDialog
        mode="update"
        open={contactOpen}
        onOpenChange={setContactOpen}
        defaultValues={collaborator}
        onUpdate={async (data) => {
          // Assuming useUpdateContactInfo is handled at a higher level
          // or properly imported if you retain the mutation hook here.
          // If you need the hook here, ensure you import it and call mutateAsync.
          console.log("Update triggered:", data)
        }}
      />
    </ProfileSectionCard>
  )
}

// --- Subcomponents ---

type InfoRowProps = {
  icon: React.ReactNode
  value: string | null | undefined
  href?: string
  label?: string
}

function InfoRow({ icon, value, href, label }: InfoRowProps) {
  if (!value) return null

  const displayText = label ?? value
  const isLink = !!href

  const content = (
    <>
      <div className="text-muted-foreground group-hover/row:text-foreground flex shrink-0 items-center justify-center transition-colors">
        {icon}
      </div>
      <span className="truncate text-sm font-medium transition-colors">
        {displayText}
      </span>
    </>
  )

  if (isLink) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group/row text-foreground hover:bg-secondary/40 hover:text-primary focus-visible:ring-ring flex items-center gap-3 rounded-(--radius-md) px-2 py-2 transition-all duration-200 outline-none focus-visible:ring-2"
      >
        {content}
      </a>
    )
  }

  return (
    <div className="group/row text-foreground flex items-center gap-3 px-2 py-2">
      {content}
    </div>
  )
}
