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
        "border-border bg-muted/10 hover:bg-muted/20 group/media-tile relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border transition-colors",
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

      {isInteractive && (
        <div className="absolute top-1 right-1 opacity-0 transition-opacity group-hover/media-tile:opacity-100">
          <div className="bg-background/85 text-foreground ring-border flex h-7 w-7 items-center justify-center rounded-md shadow-sm ring-1 backdrop-blur-sm">
            <Maximize2 className="h-4 w-4" />
          </div>
        </div>
      )}

      {onRemove && (
        <button
          type="button"
          className="bg-background/85 text-muted-foreground ring-border absolute bottom-1 right-1 inline-flex h-7 items-center justify-center rounded-md px-2 text-xs font-semibold opacity-0 shadow-sm ring-1 backdrop-blur-sm transition-opacity hover:text-foreground group-hover/media-tile:opacity-100"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onRemove()
          }}
        >
          Remove
        </button>
      )}
    </button>
  )
}

