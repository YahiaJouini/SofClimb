import { useState } from "react"
import { formatDate } from "@/lib/helpers"
import type { Experience } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Briefcase, Building, Calendar, Global, Location, Link2, DocumentText } from "iconsax-react"
import { MediaViewer } from "@/components/global/MediaViewer"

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
  const [viewingMedia, setViewingMedia] = useState(false)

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

          {/* Optional Links */}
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

            {experience.reference_url && (
              <a
                href={experience.reference_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link text-muted-foreground hover:text-primary flex w-fit items-center gap-1.5 text-xs font-medium transition-colors"
              >
                <Link2 size="14" variant="Outline" color="currentColor" />
                <span className="underline-offset-4 group-hover/link:underline">
                  Link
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

          {/* Media Thumbnail */}
          {experience.document_url && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setViewingMedia(true)}
                className="group flex flex-col items-center justify-center gap-2 rounded-lg border bg-muted/30 p-4 transition-colors hover:bg-muted/50 w-32 h-24"
              >
                <DocumentText size="24" className="text-muted-foreground group-hover:text-primary transition-colors" variant="Bulk" />
                <span className="text-xs font-medium text-muted-foreground group-hover:text-primary line-clamp-1 break-all px-2">
                  {experience.document_url.split("/").pop()}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
      {experience.document_url && (
        <MediaViewer
          open={viewingMedia}
          onOpenChange={setViewingMedia}
          url={experience.document_url}
          title={experience.document_url.split("/").pop() || "Media"}
        />
      )}
    </ProfileItemCard>
  )
}
