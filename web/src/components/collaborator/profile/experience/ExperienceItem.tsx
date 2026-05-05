
import { formatDate } from "@/lib/helpers"
import type { Experience } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Briefcase, Building, Calendar, Global, Location } from "iconsax-react"
import MediaAttachmentList from "@/components/global/MediaAttachmentList"

type Props = {
  experience: Experience
  onEdit: (experience: Experience) => void
  onDelete: (experience: Experience) => void
}

export default function ExperienceItem({
  experience,
  onEdit,
  onDelete,
}: Props) {

  const endLabel = experience.is_current
    ? "Present"
    : experience.end_date
      ? formatDate(experience.end_date)
      : "Present"

  return (
    <ProfileItemCard
      onEdit={() => onEdit(experience)}
      onDelete={() => onDelete(experience)}
    >
      <div className="flex items-start gap-4">
        {/* Visual Anchor: Large prominent icon for the item */}
        <div className="bg-secondary/80 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Briefcase size="20" variant="Bold" color="currentColor" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          {/* Header Area */}
          <div className="flex flex-col">
            <h2 className="text-foreground text-base font-bold tracking-tight">
              {experience.role}
            </h2>

            {/* Meta-data Strip */}
            <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <Building size="14" variant="Outline" color="currentColor" />
                <span className="text-foreground/90">{experience.company}</span>
              </div>

              {experience.company_address && (
                <div className="flex items-center gap-1.5">
                  <Location size="14" variant="Outline" color="currentColor" />
                  <span>{experience.company_address}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Calendar size="14" variant="Outline" color="currentColor" />
                <span className="font-mono tracking-tight">
                  {formatDate(experience.start_date)} — {endLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-4 mt-1">
            {experience.company_website && (
              <a
                href={experience.company_website}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link text-muted-foreground hover:text-primary flex w-fit items-center gap-1.5 text-xs font-medium transition-colors"
              >
                <Global size="14" variant="Outline" color="currentColor" />
                <span className="underline-offset-4 group-hover/link:underline">
                  {experience.company_website.replace(/^https?:\/\//, "")}
                </span>
              </a>
            )}
          </div>

          {/* Description */}
          {experience.description && (
            <p className="text-foreground/80 mt-1 text-sm leading-relaxed">
              {experience.description}
            </p>
          )}

          <MediaAttachmentList attachments={experience.attachments} />
        </div>
      </div>
    </ProfileItemCard>
  )
}
