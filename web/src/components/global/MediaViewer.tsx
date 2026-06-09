import { BaseDialog } from "@/components/global/BaseDialog"
import { Button } from "@/components/ui/button"
import { getFileUrl } from "@/lib/file-url"
import { DocumentDownload, Warning2 } from "iconsax-react"
import { useState } from "react"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  url: string
  title?: string
  type: "image" | "pdf"
}

export function MediaViewer({ open, onOpenChange, url, title, type }: Props) {
  const resolvedUrl = getFileUrl(url)
  const [iframeError, setIframeError] = useState(false)

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title ?? "Document Viewer"}
      className="w-[90vw] max-w-4xl"
      footer={
        <a
          href={resolvedUrl}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="focus-visible:outline-none"
        >
          <Button variant="default" type="button">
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
      <div className="border-border bg-background flex w-full items-center justify-center overflow-hidden rounded-md border">
        {type === "pdf" ? (
          !iframeError ? (
            <iframe
              src={`${resolvedUrl}#toolbar=0&view=FitH`}
              title={title ?? "PDF Document"}
              className="h-[75vh] w-full border-0 bg-white"
              onError={() => setIframeError(true)}
            />
          ) : (
            <div className="text-muted-foreground flex flex-col items-center gap-2">
              <Warning2
                size="32"
                variant="Outline"
                color="currentColor"
                className="text-destructive"
              />
              <p className="text-foreground text-sm font-semibold">
                Render Failed
              </p>
              <p className="text-xs">Please use the download button below.</p>
            </div>
          )
        ) : (
          <img
            src={resolvedUrl}
            alt={title ?? "Attachment preview"}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        )}
      </div>
    </BaseDialog>
  )
}
