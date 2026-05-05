
import { formatDate } from "@/lib/helpers"
import type { Certification } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Award, Verify, Calendar } from "iconsax-react"
import MediaAttachmentList from "@/components/global/MediaAttachmentList"

type Props = {
  certification: Certification
  onEdit: (certification: Certification) => void
  onDelete: (certification: Certification) => void
}

export default function CertificationItem({
  certification,
  onEdit,
  onDelete,
}: Props) {

  return (
    <ProfileItemCard
      onEdit={() => onEdit(certification)}
      onDelete={() => onDelete(certification)}
    >
      <div className="flex items-start gap-4">
        <div className="bg-secondary/80 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Award size="20" variant="Bold" color="currentColor" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex flex-col">
            <h2 className="text-foreground text-base font-bold tracking-tight">
              {certification.title}
            </h2>

            <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <Verify size="14" variant="Outline" color="currentColor" />
                <span className="text-foreground/90">{certification.issuer}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar size="14" variant="Outline" color="currentColor" />
                <span className="font-mono tracking-tight">
                  {formatDate(certification.issue_date)}
                  {certification.expiration_date &&
                    ` — ${formatDate(certification.expiration_date)}`}
                </span>
              </div>
            </div>
          </div>

          <MediaAttachmentList attachments={certification.attachments} />
        </div>
      </div>
    </ProfileItemCard>
  )
}
