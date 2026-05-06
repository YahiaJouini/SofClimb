import { useState } from "react"
import { MediaViewer } from "@/components/global/MediaViewer"
import type { AttachmentOut } from "@/types/attachment"
import { MediaAttachmentTile } from "@/components/global/MediaAttachmentTile"

type Props = {
  attachments?: AttachmentOut[] | null
}

function inferKind(a: AttachmentOut): "image" | "pdf" | "link" | "file" {
  if (a.type === "LINK") return "link"
  if (a.mime_type?.includes("pdf")) return "pdf"
  if (a.mime_type?.startsWith("image/")) return "image"
  const lower = a.url.toLowerCase()
  if (lower.endsWith(".pdf") || lower.includes("pdf")) return "pdf"
  if (
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".png") ||
    lower.endsWith(".webp") ||
    lower.endsWith(".gif")
  )
    return "image"
  return "file"
}

export default function MediaAttachmentList({ attachments }: Props) {
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null)
  const [selectedTitle, setSelectedTitle] = useState<string | undefined>(
    undefined,
  )

  if (!attachments || attachments.length === 0) return null

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {attachments.map((attachment) => {
        const kind = inferKind(attachment)
        const label =
          attachment.title ||
          attachment.file_name ||
          (kind === "link" ? "External Link" : "Attachment")

        return (
          <div
            key={attachment.id}
            className="flex items-center"
          >
            <MediaAttachmentTile
              label={label}
              kind={kind}
              previewUrl={kind === "image" ? attachment.url : null}
              onClick={() => {
                if (kind === "link") {
                  // Only preview links in modal if they're direct-view assets (image/pdf)
                  const lower = attachment.url.toLowerCase()
                  const isDirectPreview =
                    lower.endsWith(".pdf") ||
                    lower.includes("pdf") ||
                    lower.endsWith(".jpg") ||
                    lower.endsWith(".jpeg") ||
                    lower.endsWith(".png") ||
                    lower.endsWith(".webp") ||
                    lower.endsWith(".gif")

                  if (!isDirectPreview) {
                    window.open(attachment.url, "_blank", "noopener noreferrer")
                    return
                  }
                }

                setSelectedTitle(label)
                setSelectedMediaUrl(attachment.url)
              }}
            />
          </div>
        )
      })}

      {selectedMediaUrl && (
        <MediaViewer
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedMediaUrl(null)
              setSelectedTitle(undefined)
            }
          }}
          url={selectedMediaUrl}
          title={selectedTitle}
        />
      )}
    </div>
  )
}
