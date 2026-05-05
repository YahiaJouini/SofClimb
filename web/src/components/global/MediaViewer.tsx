import { DocumentDownload } from "iconsax-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { Button } from "@/components/ui/button"
import { getFileUrl } from "@/lib/file-url"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  url: string
  title?: string
}

function getMediaType(url: string): "pdf" | "image" | "unknown" {
  const lower = url.toLowerCase()
  if (lower.endsWith(".pdf")) return "pdf"
  if (
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".png") ||
    lower.endsWith(".webp") ||
    lower.endsWith(".gif")
  )
    return "image"
  if (lower.includes("pdf")) return "pdf"
  return "image"
}

export function MediaViewer({ open, onOpenChange, url, title }: Props) {
  const resolvedUrl = getFileUrl(url)
  const mediaType = getMediaType(url)

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title ?? "Document Viewer"}
      description="View the attached certificate document."
      className="max-w-3xl"
      footer={
        <a
          href={resolvedUrl}
          target="_blank"
          rel="noopener noreferrer"
          download
        >
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-2 text-xs"
            type="button"
          >
            <DocumentDownload
              size="16"
              variant="Outline"
              color="currentColor"
            />
            Download
          </Button>
        </a>
      }
    >
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-lg border border-border bg-secondary p-4">
        {mediaType === "pdf" ? (
          <iframe
            src={resolvedUrl}
            title={title ?? "Certificate PDF"}
            className="h-full min-h-[55vh] w-full rounded-md"
          />
        ) : (
          <img
            src={resolvedUrl}
            alt={title ?? "Certificate"}
            className="max-h-[65vh] max-w-full rounded-md object-contain"
          />
        )}
      </div>
    </BaseDialog>
  )
}
