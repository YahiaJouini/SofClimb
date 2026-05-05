import { useState } from "react"
import { formatDate } from "@/lib/helpers"
import type { Certification } from "@/types/collaborator"
import ProfileItemCard from "../ProfileItemCard"
import { Award, Verify, Calendar, Global, DocumentText } from "iconsax-react"
import { MediaViewer } from "@/components/global/MediaViewer"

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
  const [viewingMedia, setViewingMedia] = useState(false)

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

          {/* Credential Link */}
          {certification.credential_url && (
            <a
              href={certification.credential_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link text-muted-foreground hover:text-primary flex w-fit items-center gap-1.5 text-xs font-medium transition-colors"
            >
              <Global size="14" variant="Outline" color="currentColor" />
              <span className="underline-offset-4 group-hover/link:underline">
                View Credential
              </span>
            </a>
          )}

          {/* Media Thumbnail */}
          {certification.document_url && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setViewingMedia(true)}
                className="group flex flex-col items-center justify-center gap-2 rounded-lg border bg-muted/30 p-4 transition-colors hover:bg-muted/50 w-32 h-24"
              >
                <DocumentText size="24" className="text-muted-foreground group-hover:text-primary transition-colors" variant="Bulk" />
                <span className="text-xs font-medium text-muted-foreground group-hover:text-primary line-clamp-1 break-all px-2">
                  {certification.document_url.split("/").pop()}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
      {certification.document_url && (
        <MediaViewer
          open={viewingMedia}
          onOpenChange={setViewingMedia}
          url={certification.document_url}
          title={certification.document_url.split("/").pop() || "Media"}
        />
      )}
    </ProfileItemCard>
  )
}
