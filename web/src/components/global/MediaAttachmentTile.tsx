import { DocumentText, Link2, Image as ImageIcon } from "iconsax-react"
import { Maximize2 } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  kind: "image" | "pdf" | "link" | "file"
  previewUrl?: string | null
  onClick?: () => void
  onRemove?: () => void
}

export function MediaAttachmentTile({
  label,
  kind,
  previewUrl,
  onClick,
  onRemove,
}: Props) {
  const isInteractive = Boolean(onClick)

  const icon =
    kind === "pdf" ? (
      <DocumentText size="22" className="text-red-500" variant="Bold" />
    ) : kind === "link" ? (
      <Link2 size="22" className="text-blue-500" variant="Bold" />
    ) : kind === "image" ? (
      <ImageIcon size="22" className="text-emerald-500" variant="Bold" />
    ) : (
      <DocumentText size="22" className="text-muted-foreground" variant="Bold" />
    )

  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={cn(
        "border-border bg-muted/10 hover:bg-muted/20 group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border transition-colors",
        !isInteractive && "cursor-default hover:bg-muted/10",
      )}
    >
      {kind === "image" && previewUrl ? (
        <img
          src={previewUrl}
          alt={label}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          {icon}
        </div>
      )}

      {(isInteractive || onRemove) && (
        <div className="bg-foreground/60 text-background absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex items-center gap-2">
            {isInteractive && <Maximize2 className="h-4 w-4" />}
            {onRemove && (
              <span
                className="text-xs font-semibold underline underline-offset-2"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onRemove()
                }}
              >
                Remove
              </span>
            )}
          </div>
        </div>
      )}
    </button>
  )
}

