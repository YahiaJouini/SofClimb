import { DocumentText, Image, Link2 } from "iconsax-react"
import { useState } from "react"
import { MediaViewer } from "@/components/global/MediaViewer"
import type { AttachmentOut } from "@/types/attachment"

interface MediaAttachmentListProps {
  attachments?: AttachmentOut[] | null
}

export default function MediaAttachmentList({
  attachments,
}: MediaAttachmentListProps) {
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null)

  if (!attachments || attachments.length === 0) return null

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {attachments.map((attachment) => {
        const isPdf = attachment.mime_type?.includes("pdf")
        const isLink = attachment.type === "LINK"

        const icon = isPdf ? (
          <DocumentText size="18" className="text-red-500 shrink-0" variant="Bold" />
        ) : isLink ? (
          <Link2 size="18" className="text-blue-500 shrink-0" variant="Bold" />
        ) : (
          <Image size="18" className="text-emerald-500 shrink-0" variant="Bold" />
        )

        const label = attachment.title || attachment.file_name || (isLink ? "External Link" : "Attachment")

        return (
          <div
            key={attachment.id}
            onClick={() => {
              if (isLink) {
                window.open(attachment.url, "_blank", "noopener noreferrer")
              } else {
                setSelectedMediaUrl(attachment.url)
              }
            }}
            className="flex max-w-[200px] cursor-pointer items-center gap-2 rounded-full border border-border bg-muted/20 px-3 py-1.5 transition-colors hover:bg-muted/40"
          >
            {icon}
            <span className="truncate text-xs font-medium text-foreground">
              {label}
            </span>
          </div>
        )
      })}

      {selectedMediaUrl && (
        <MediaViewer
          open={true}
          onOpenChange={(open) => { if (!open) setSelectedMediaUrl(null) }}
          url={selectedMediaUrl}
        />
      )}
    </div>
  )
}
