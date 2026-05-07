import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { DocumentUpload, CloseCircle } from "iconsax-react"
import { cn } from "@/lib/utils"

type Props = {
  onAnalyse: (file: File) => void
  isLoading: boolean
}

const MAX_SIZE_MB = 10
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

export function CVUpload({ onAnalyse, isLoading }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [selected, setSelected] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const validate = (file: File): string | null => {
    if (file.type !== "application/pdf") return "Only PDF files are accepted."
    if (file.size > MAX_SIZE_BYTES) return `File must be under ${MAX_SIZE_MB} MB.`
    return null
  }

  const handleFile = (file: File) => {
    const err = validate(file)
    if (err) {
      setFileError(err)
      setSelected(null)
      return
    }
    setFileError(null)
    setSelected(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset so same file can be re-selected after clearing
    e.target.value = ""
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleSubmit = () => {
    if (selected) onAnalyse(selected)
  }

  const handleClear = () => {
    setSelected(null)
    setFileError(null)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop PDF here or click to select"
        onClick={() => !isLoading && fileRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !isLoading && fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 transition-colors select-none",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
          isLoading && "pointer-events-none opacity-60",
        )}
      >
        <div className="bg-secondary text-muted-foreground flex size-12 items-center justify-center rounded-full">
          <DocumentUpload size="22" variant="Outline" color="currentColor" />
        </div>
        <div className="text-center">
          <p className="text-foreground text-sm font-semibold">
            {dragOver ? "Release to analyse" : "Drag & drop your CV here"}
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            PDF only · max {MAX_SIZE_MB} MB
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLoading}
          onClick={(e) => { e.stopPropagation(); fileRef.current?.click() }}
        >
          Browse file
        </Button>
      </div>

      {/* File error */}
      {fileError && (
        <p className="text-destructive flex items-center gap-1.5 text-xs font-medium">
          <CloseCircle size="14" variant="Bold" color="currentColor" />
          {fileError}
        </p>
      )}

      {/* Selected file + action */}
      {selected && !fileError && (
        <div className="bg-muted/40 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5">
          <p className="text-foreground truncate text-sm font-medium" title={selected.name}>
            {selected.name}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground h-7 w-7"
              onClick={handleClear}
              disabled={isLoading}
              aria-label="Clear selection"
            >
              <CloseCircle size="16" variant="Outline" color="currentColor" />
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? "Analysing…" : "Analyse CV"}
            </Button>
          </div>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/pdf"
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  )
}
