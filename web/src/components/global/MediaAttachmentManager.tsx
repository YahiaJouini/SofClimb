import { useState, useRef } from "react"
import { DocumentUpload, Link2, Trash, DocumentText, Image } from "iconsax-react"
import { Button } from "@/components/ui/button"
import type { PendingAttachment } from "@/types/attachment"

interface MediaAttachmentManagerProps {
  value?: PendingAttachment[] | null
  onChange: (value: PendingAttachment[]) => void
}

export default function MediaAttachmentManager({
  value = [],
  onChange,
}: MediaAttachmentManagerProps) {
  const currentAttachments = value || []
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [linkUrl, setLinkUrl] = useState("")
  const [linkTitle, setLinkTitle] = useState("")
  const [isAddingLink, setIsAddingLink] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file) => ({
        state: "NEW_FILE" as const,
        file,
        id: crypto.randomUUID(),
      }))
      onChange([...currentAttachments, ...newFiles])
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleAddLink = () => {
    if (linkUrl.trim()) {
      const newLink: PendingAttachment = {
        state: "NEW_LINK",
        url: linkUrl.trim(),
        title: linkTitle.trim() || linkUrl.trim(),
      }
      onChange([...currentAttachments, newLink])
      setLinkUrl("")
      setLinkTitle("")
      setIsAddingLink(false)
    }
  }

  const handleRemove = (indexToRemove: number) => {
    onChange(currentAttachments.filter((_, index) => index !== indexToRemove))
  }

  return (
    <div className="flex flex-col gap-4">
      {/* List of Attachments */}
      {currentAttachments.length > 0 && (
        <div className="flex flex-col gap-2">
          {currentAttachments.map((attachment, index) => {
            let icon = null
            let label = ""
            let sublabel = ""

            if (attachment.state === "EXISTING") {
              const isPdf = attachment.data.mime_type?.includes("pdf")
              icon = isPdf ? (
                <DocumentText size="24" className="text-red-500" variant="Bold" />
              ) : attachment.data.type === "LINK" ? (
                <Link2 size="24" className="text-blue-500" variant="Bold" />
              ) : (
                <Image size="24" className="text-emerald-500" variant="Bold" />
              )
              label = attachment.data.title || attachment.data.file_name || "Attachment"
              sublabel = attachment.data.type === "LINK" ? attachment.data.url : "Uploaded File"
            } else if (attachment.state === "NEW_LINK") {
              icon = <Link2 size="24" className="text-blue-500" variant="Bold" />
              label = attachment.title
              sublabel = attachment.url
            } else if (attachment.state === "NEW_FILE") {
              const isPdf = attachment.file.type.includes("pdf")
              icon = isPdf ? (
                <DocumentText size="24" className="text-red-500" variant="Bold" />
              ) : (
                <Image size="24" className="text-emerald-500" variant="Bold" />
              )
              label = attachment.file.name
              sublabel = "Pending upload"
            }

            return (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-3 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-background shadow-sm">
                    {icon}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-sm font-medium text-foreground">
                      {label}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {sublabel}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => handleRemove(index)}
                >
                  <Trash size="16" />
                </Button>
              </div>
            )
          })}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-3">
        {isAddingLink ? (
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/10 p-4">
            <h4 className="text-sm font-medium">Add External Link</h4>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium">URL</label>
                <input type="url" className="form-control" placeholder="https://" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium">Display Title (Optional)</label>
                <input type="text" className="form-control" placeholder="e.g. My Portfolio" value={linkTitle} onChange={(e) => setLinkTitle(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAddingLink(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleAddLink}
                disabled={!linkUrl.trim()}
              >
                Add Link
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-dashed bg-muted/20 hover:bg-muted/40"
              onClick={() => fileInputRef.current?.click()}
            >
              <DocumentUpload size="18" className="mr-2 text-primary" />
              Upload Media
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-dashed bg-muted/20 hover:bg-muted/40"
              onClick={() => setIsAddingLink(true)}
            >
              <Link2 size="18" className="mr-2 text-primary" />
              Add Link
            </Button>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          multiple
          onChange={handleFileChange}
          accept="image/*,application/pdf"
        />
      </div>
    </div>
  )
}
