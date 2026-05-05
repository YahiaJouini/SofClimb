import { useState } from "react"
import { formatDate } from "@/lib/helpers"
import type { Education } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Book, Building, Calendar, Link2, DocumentText } from "iconsax-react"
import { MediaViewer } from "@/components/global/MediaViewer"

type Props = {
  education: Education
  onEdit: (education: Education) => void
  onDelete: (education: Education) => void
}

export default function EducationItem({ education, onEdit, onDelete }: Props) {
  const [viewingMedia, setViewingMedia] = useState(false)

  const endLabel = education.is_current
    ? "Present"
    : education.end_date
      ? formatDate(education.end_date)
      : "Present"

  return (
    <ProfileItemCard
      onEdit={() => onEdit(education)}
      onDelete={() => onDelete(education)}
    >
      <div className="flex items-start gap-4">
        <div className="bg-secondary/80 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Book size="20" variant="Bold" color="currentColor" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex flex-col">
            <h2 className="text-foreground text-base font-bold tracking-tight">
              {education.degree}
            </h2>

            <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <Building size="14" variant="Outline" color="currentColor" />
                <span className="text-foreground/90">{education.institution}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar size="14" variant="Outline" color="currentColor" />
                <span className="font-mono tracking-tight">
                  {formatDate(education.start_date)} — {endLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Optional Link */}
          {education.reference_url && (
            <a
              href={education.reference_url}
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

          {/* Description */}
          {education.description && (
            <p className="text-foreground/80 mt-1 text-sm leading-relaxed">
              {education.description}
            </p>
          )}

          {/* Media Thumbnail */}
          {education.document_url && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setViewingMedia(true)}
                className="group flex flex-col items-center justify-center gap-2 rounded-lg border bg-muted/30 p-4 transition-colors hover:bg-muted/50 w-32 h-24"
              >
                <DocumentText size="24" className="text-muted-foreground group-hover:text-primary transition-colors" variant="Bulk" />
                <span className="text-xs font-medium text-muted-foreground group-hover:text-primary line-clamp-1 break-all px-2">
                  {education.document_url.split("/").pop()}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
      {education.document_url && (
        <MediaViewer
          open={viewingMedia}
          onOpenChange={setViewingMedia}
          url={education.document_url}
          title={education.document_url.split("/").pop() || "Media"}
        />
      )}
    </ProfileItemCard>
  )
}
