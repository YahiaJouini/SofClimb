import {
  DocumentText,
  Link21,
  Maximize4,
  ExportSquare,
  CloseCircle,
  Image as ImageIcon,
} from "iconsax-react"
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

  return (
    <div className="group/tile relative flex w-24 flex-col gap-2 sm:w-28">
      {/* Detached Remove Action */}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
            onRemove()
          }}
          className="bg-background text-muted-foreground ring-border hover:text-destructive absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-sm ring-1 transition-colors focus:opacity-100 sm:opacity-0 sm:group-hover/tile:opacity-100"
          aria-label="Remove attachment"
        >
          <CloseCircle size="20" color="currentColor" variant="Bold" />
        </button>
      )}

      {/* The Blob */}
      <button
        type="button"
        title={label}
        onClick={onClick}
        disabled={!isInteractive}
        className={cn(
          "border-border bg-secondary relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border transition-all sm:h-28 sm:w-28",
          isInteractive
            ? "group-hover/tile:border-primary/50 cursor-pointer group-hover/tile:shadow-sm"
            : "cursor-default",
        )}
      >
        {/* Base Visuals (Theme Semantic Colors) */}
        {kind === "image" && previewUrl ? (
          <img
            src={previewUrl}
            alt={label}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : kind === "pdf" ? (
          <DocumentText
            size="32"
            color="currentColor"
            variant="Outline"
            className="text-destructive"
          />
        ) : kind === "link" ? (
          <Link21
            size="32"
            color="currentColor"
            variant="Outline"
            className="text-primary"
          />
        ) : (
          <ImageIcon
            size="32"
            color="currentColor"
            variant="Outline"
            className="text-success"
          />
        )}

        {/* Dynamic Theme Overlay */}
        {isInteractive && (
          <div className="bg-foreground/40 absolute inset-0 flex items-center justify-center opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover/tile:opacity-100">
            {kind === "image" || kind === "pdf" ? (
              <Maximize4
                size="28"
                color="currentColor"
                variant="Outline"
                className="text-background"
              />
            ) : (
              <ExportSquare
                size="28"
                color="currentColor"
                variant="Outline"
                className="text-background"
              />
            )}
          </div>
        )}
      </button>

      {/* External Meta */}
      <div className="flex w-full flex-col px-0.5">
        <span
          className="text-foreground truncate text-xs font-medium"
          title={label}
        >
          {label}
        </span>
        <span className="text-muted-foreground text-[9px] font-bold tracking-wider uppercase">
          {kind}
        </span>
      </div>
    </div>
  )
}
