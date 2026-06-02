import { useState } from "react"
import { DocumentText, Link21, Maximize4, ExportSquare } from "iconsax-react"
import { MediaViewer } from "./MediaViewer"
import { getFileUrl } from "@/lib/file-url"
import type { AttachmentOut } from "@/types/attachment"

type Props = {
  attachments?: AttachmentOut[] | null
}

type Kind = "image" | "pdf" | "link" | "file"

function inferKind(a: AttachmentOut): Kind {
  if (a.type === "LINK") return "link"
  const mime = a.mime_type?.toLowerCase() || ""
  const url = a.url.toLowerCase()

  if (mime.includes("pdf") || url.includes(".pdf")) return "pdf"
  if (mime.startsWith("image/") || url.match(/\.(jpg|jpeg|png|webp|gif)$/i)) {
    return "image"
  }
  return "file"
}

export default function MediaAttachmentList({ attachments }: Props) {
  const [selectedMedia, setSelectedMedia] = useState<{
    url: string
    title: string
    type: "image" | "pdf"
  } | null>(null)

  if (!attachments || attachments.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap gap-3">
      {attachments.map((attachment) => {
        const kind = inferKind(attachment)
        const label = attachment.title || attachment.file_name || "Untitled"
        const isPreviewable = kind === "image" || kind === "pdf"

        return (
          <button
            key={attachment.id}
            type="button"
            onClick={() => {
              if (isPreviewable) {
                setSelectedMedia({
                  url: attachment.url,
                  title: label,
                  type: kind,
                })
              } else {
                window.open(getFileUrl(attachment.url), "_blank", "noopener noreferrer")
              }
            }}
            className="group border-border bg-card hover:border-primary/50 hover:bg-secondary/40 relative flex h-14 w-60 flex-shrink-0 items-center gap-3 rounded-md border p-1.5 text-left transition-colors duration-200"
          >
            {/* Left Thumbnail / Icon Area */}
            <div className="bg-secondary text-muted-foreground group-hover:bg-background group-hover:text-primary relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded transition-colors">
              {kind === "image" ? (
                <img
                  src={getFileUrl(attachment.url)}
                  alt={label}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                />
              ) : kind === "pdf" ? (
                <DocumentText
                  size="20"
                  variant="Outline" color="currentColor"
                />
              ) : (
                <Link21 size="20" variant="Outline" color="currentColor" />
              )}
            </div>

            {/* Middle Text Area - Single line, centered vertically */}
            <div className="flex min-w-0 flex-1 items-center">
              <span
                className="text-foreground truncate text-sm font-medium"
                title={label}
              >
                {label}
              </span>
            </div>

            {/* Right Action Icon (Revealed on Hover) */}
            <div className="text-muted-foreground group-hover:text-foreground flex shrink-0 items-center justify-center pr-2 opacity-0 transition-all duration-200 group-hover:opacity-100">
              {isPreviewable ? (
                <Maximize4 size="16" variant="Outline" color="currentColor" />
              ) : (
                <ExportSquare size="16" variant="Outline" color="currentColor" />
              )}
            </div>
          </button>
        )
      })}

      {selectedMedia && (
        <MediaViewer
          open={!!selectedMedia}
          onOpenChange={(open) => !open && setSelectedMedia(null)}
          url={selectedMedia.url}
          title={selectedMedia.title}
          type={selectedMedia.type}
        />
      )}
    </div>
  )
}
