import { formatDate } from "@/lib/helpers"
import type { Education } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Book, Building, Calendar } from "iconsax-react"
import MediaAttachmentList from "@/components/global/MediaAttachmentList"

type Props = {
  education: Education
  onEdit: (education: Education) => void
  onDelete: (education: Education) => void
}

export default function EducationItem({ education, onEdit, onDelete }: Props) {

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

          {/* Description */}
          {education.description && (
            <p className="text-foreground/80 mt-1 text-sm leading-relaxed">
              {education.description}
            </p>
          )}

          <MediaAttachmentList attachments={education.attachments} />
        </div>
      </div>
    </ProfileItemCard>
  )
}
