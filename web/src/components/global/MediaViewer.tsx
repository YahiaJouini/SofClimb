import { DocumentDownload } from "iconsax-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  // Fallback: check for common patterns
  if (lower.includes("pdf")) return "pdf"
  return "image"
}

export function MediaViewer({ open, onOpenChange, url, title }: Props) {
  const resolvedUrl = getFileUrl(url)
  const mediaType = getMediaType(url)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border flex max-h-[90vh] max-w-3xl flex-col gap-0 overflow-hidden border p-0">
        <DialogHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {title ?? "Document Viewer"}
          </DialogTitle>
          <div className="flex items-center gap-2">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                type="button"
              >
                <DocumentDownload
                  size="14"
                  variant="Outline"
                  color="currentColor"
                />
                Download
              </Button>
            </a>
          </div>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-secondary p-4">
          {mediaType === "pdf" ? (
            <iframe
              src={resolvedUrl}
              title={title ?? "Certificate PDF"}
              className="h-full min-h-[60vh] w-full rounded-md border border-border"
            />
          ) : (
            <img
              src={resolvedUrl}
              alt={title ?? "Certificate"}
              className="max-h-[70vh] max-w-full rounded-md border border-border object-contain shadow-sm"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
