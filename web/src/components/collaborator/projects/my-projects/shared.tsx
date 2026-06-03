import type { Icon } from "iconsax-react"
import { ExportSquare } from "iconsax-react"
import { UserAvatar } from "@/components/global/UserAvatar"
import type {
  MyProjectTeamMember,
  MyProjectLead,
} from "@/types/collaborator/my-projects"

// ---------------------------------------------------------------------------
// Clickable Team Member Row
// ---------------------------------------------------------------------------

export function TeamMemberRow({
  member,
  onClick,
}: {
  member: MyProjectTeamMember
  onClick: (id: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(member.id)}
      className="hover:bg-muted/40 flex cursor-pointer items-center gap-2.5 rounded-lg p-1.5 transition-colors"
    >
      <UserAvatar
        imageUrl={member.image_url}
        firstName={member.first_name}
        lastName={member.last_name}
        className="h-7 w-7"
      />
      <div className="min-w-0 text-left">
        <p className="text-foreground truncate text-xs font-medium">
          {member.first_name} {member.last_name}
        </p>
        <p className="text-muted-foreground truncate text-[10px]">
          {member.role_title} · {member.hours_per_week}h/w
        </p>
      </div>
    </button>
  )
}

// ---------------------------------------------------------------------------
// Clickable Lead
// ---------------------------------------------------------------------------

export function LeadRow({
  lead,
  onClick,
}: {
  lead: MyProjectLead | null
  onClick: (id: string) => void
}) {
  if (!lead) return null
  return (
    <button
      type="button"
      onClick={() => onClick(lead.id)}
      className="hover:bg-muted/40 flex cursor-pointer items-center gap-2 rounded-lg p-1.5 transition-colors"
    >
      <UserAvatar
        imageUrl={lead.image_url}
        firstName={lead.first_name}
        lastName={lead.last_name}
        className="h-6 w-6"
      />
      <div className="min-w-0 text-left">
        <p className="text-foreground truncate text-xs font-medium">
          {lead.first_name} {lead.last_name}
        </p>
      </div>
      <ExportSquare
        size="12"
        variant="Outline"
        color="currentColor"
        className="text-muted-foreground ml-auto shrink-0"
      />
    </button>
  )
}

// ---------------------------------------------------------------------------
// Metric Pill
// ---------------------------------------------------------------------------

export function MetricPill({
  icon: IconComp,
  text,
}: {
  icon: Icon
  text: string
}) {
  return (
    <div className="flex items-center gap-1.5">
      <IconComp
        size="14"
        variant="Outline"
        color="currentColor"
        className="text-muted-foreground"
      />
      <span className="text-foreground font-medium tabular-nums">{text}</span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Section Heading
// ---------------------------------------------------------------------------

export function SectionHeading({
  icon: IconComp,
  iconColor,
  title,
}: {
  icon: Icon
  iconColor: string
  title: string
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <IconComp
        size="18"
        variant="Bold"
        color="currentColor"
        className={iconColor}
      />
      <h2 className="text-foreground text-lg font-semibold">{title}</h2>
    </div>
  )
}
