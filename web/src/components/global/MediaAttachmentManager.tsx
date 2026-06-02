import { useEffect, useMemo, useRef, useState } from "react"
import { DocumentUpload, Link2 } from "iconsax-react"
import { Button } from "@/components/ui/button"
import type { PendingAttachment } from "@/types/attachment"
import { MediaAttachmentTile } from "@/components/global/MediaAttachmentTile"
import { MediaViewer } from "@/components/global/MediaViewer"
import { getFileUrl } from "@/lib/file-url"

type Props = {
  value?: PendingAttachment[] | null
  onChange: (value: PendingAttachment[]) => void
}

export default function MediaAttachmentManager({
  value = [],
  onChange,
}: Props) {
  const currentAttachments = value || []
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrlMapRef = useRef<Map<string, string>>(new Map())

  const [linkUrl, setLinkUrl] = useState("")
  const [linkTitle, setLinkTitle] = useState("")
  const [isAddingLink, setIsAddingLink] = useState(false)

  const [selectedUrl, setSelectedUrl] = useState<string | null>(null)
  const [selectedTitle, setSelectedTitle] = useState<string | undefined>(
    undefined,
  )

  const existingBlobIds = useMemo(() => {
    const ids = new Set<string>()
    for (const a of currentAttachments) {
      if (a.state === "NEW_FILE") ids.add(a.id)
    }
    return ids
  }, [currentAttachments])

  useEffect(() => {
    for (const [id, url] of previewUrlMapRef.current.entries()) {
      if (!existingBlobIds.has(id)) {
        URL.revokeObjectURL(url)
        previewUrlMapRef.current.delete(id)
      }
    }
  }, [existingBlobIds])

  useEffect(() => {
    return () => {
      for (const url of previewUrlMapRef.current.values()) {
        URL.revokeObjectURL(url)
      }
      previewUrlMapRef.current.clear()
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file) => ({
        state: "NEW_FILE" as const,
        file,
        id: crypto.randomUUID(),
      }))
      onChange([...currentAttachments, ...newFiles])
      if (fileInputRef.current) fileInputRef.current.value = ""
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
      {/* Display Grid using the new clean tile */}
      {currentAttachments.length > 0 && (
        <div className="flex flex-wrap gap-4 pt-2">
          {currentAttachments.map((attachment, index) => {
            const remove = () => handleRemove(index)

            if (attachment.state === "EXISTING") {
              const isPdf = attachment.data.mime_type?.includes("pdf")
              const isImage = attachment.data.mime_type?.startsWith("image/")
              const kind =
                attachment.data.type === "LINK"
                  ? "link"
                  : isPdf
                    ? "pdf"
                    : isImage
                      ? "image"
                      : "file"
              const label =
                attachment.data.title ||
                attachment.data.file_name ||
                "Attachment"

              return (
                <MediaAttachmentTile
                  key={attachment.data.id}
                  label={label}
                  kind={kind}
                  previewUrl={kind === "image" ? getFileUrl(attachment.data.url) : null}
                  onClick={() => {
                    if (kind === "image" || kind === "pdf") {
                      setSelectedTitle(label)
                      setSelectedUrl(attachment.data.url)
                    } else {
                      window.open(getFileUrl(attachment.data.url), "_blank")
                    }
                  }}
                  onRemove={remove}
                />
              )
            }

            if (attachment.state === "NEW_LINK") {
              return (
                <MediaAttachmentTile
                  key={`link-${attachment.url}-${index}`}
                  label={attachment.title}
                  kind="link"
                  previewUrl={null}
                  onClick={() => window.open(attachment.url, "_blank")}
                  onRemove={remove}
                />
              )
            }

            const blobId = attachment.id
            let previewUrl = previewUrlMapRef.current.get(blobId)
            if (!previewUrl) {
              previewUrl = URL.createObjectURL(attachment.file)
              previewUrlMapRef.current.set(blobId, previewUrl)
            }

            const isPdf = attachment.file.type.includes("pdf")
            const isImage = attachment.file.type.startsWith("image/")
            const kind = isPdf ? "pdf" : isImage ? "image" : "file"

            return (
              <MediaAttachmentTile
                key={blobId}
                label={attachment.file.name}
                kind={kind}
                previewUrl={kind === "image" ? previewUrl : null}
                onClick={() => {
                  if (kind === "image" || kind === "pdf") {
                    setSelectedTitle(attachment.file.name)
                    setSelectedUrl(previewUrl as string)
                  } else {
                    window.open(previewUrl as string, "_blank")
                  }
                }}
                onRemove={remove}
              />
            )
          })}
        </div>
      )}

      {/* Your Original Controls Layout */}
      <div className="flex flex-col gap-3">
        {isAddingLink ? (
          <div className="border-border bg-muted/10 flex flex-col gap-3 rounded-lg border p-4">
            <h4 className="text-sm font-medium">Add External Link</h4>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium">
                  URL
                </label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium">
                  Display Title (Optional)
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. My Portfolio"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-1 flex justify-end gap-2">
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
              className="bg-muted/20 hover:bg-muted/40 flex-1 border-dashed"
              onClick={() => fileInputRef.current?.click()}
            >
              <DocumentUpload size="18" className="text-primary mr-2" />
              Upload Media
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-muted/20 hover:bg-muted/40 flex-1 border-dashed"
              onClick={() => setIsAddingLink(true)}
            >
              <Link2 size="18" className="text-primary mr-2" />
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

      {selectedUrl && (
        <MediaViewer
          open={!!selectedUrl}
          onOpenChange={(open) => !open && setSelectedUrl(null)}
          url={selectedUrl}
          title={selectedTitle}
          type={selectedUrl.toLowerCase().includes("pdf") ? "pdf" : "image"}
        />
      )}
    </div>
  )
}
