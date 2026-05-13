import { useCallback, useEffect, useRef, useState } from "react"
import {
  DocumentUpload,
  DocumentText1,
  CloseCircle,
  Magicpen,
  SearchNormal1,
  Category2,
} from "iconsax-react"

import { Progress } from "@/components/ui/progress"

export type UploadState = "idle" | "uploading" | "done" | "error"

const LOADING_PHASES = [
  {
    icon: DocumentUpload,
    text: "Uploading your CV…",
    sub: "Preparing document for analysis",
  },
  {
    icon: Magicpen,
    text: "Analyzing with AI…",
    sub: "Extracting education, experience, and certifications",
  },
  {
    icon: SearchNormal1,
    text: "Extracting skills…",
    sub: "Identifying your technical and professional skills",
  },
  {
    icon: Category2,
    text: "Mapping to company taxonomy…",
    sub: "Matching skills to the organization's catalog",
  },
] as const

export type CvDropZoneProps = {
  onFileAccepted: (file: File) => void | Promise<void>
  uploadState: UploadState
  errorMessage?: string
  file: File | null
  onClear: () => void
  maxSizeMb?: number
}

export function CvDropZone({
  onFileAccepted,
  uploadState,
  errorMessage,
  file,
  onClear,
  maxSizeMb = 10,
}: CvDropZoneProps) {
  const [dragActive, setDragActive] = useState(false)
  const [loadingPhase, setLoadingPhase] = useState(0)

  const phaseTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Cycle through loading phases while uploading
  useEffect(() => {
    if (uploadState === "uploading") {
      setLoadingPhase(0)
      phaseTimerRef.current = setInterval(() => {
        setLoadingPhase((p) => Math.min(p + 1, LOADING_PHASES.length - 1))
      }, 4000)
    } else {
      if (phaseTimerRef.current) {
        clearInterval(phaseTimerRef.current)
        phaseTimerRef.current = null
      }
    }
    return () => {
      if (phaseTimerRef.current) clearInterval(phaseTimerRef.current)
    }
  }, [uploadState])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragActive(false)
      if (uploadState === "uploading") return // Block re-drops during upload
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) onFileAccepted(droppedFile)
    },
    [onFileAccepted, uploadState],
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (uploadState !== "uploading") setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) onFileAccepted(selected)
  }

  // Compute a fake progress value from the loading phase
  const progressValue =
    uploadState === "uploading"
      ? Math.min(20 + loadingPhase * 25, 90)
      : uploadState === "done"
        ? 100
        : 0

  const CurrentPhaseIcon =
    uploadState === "uploading"
      ? LOADING_PHASES[loadingPhase].icon
      : DocumentUpload

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`relative flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
        uploadState === "uploading"
          ? "pointer-events-none border-primary/40 bg-primary/[0.03]"
          : dragActive
            ? "border-primary bg-primary/5 scale-[1.01]"
            : uploadState === "done"
              ? "border-green-500/50 bg-green-50/50 dark:bg-green-950/10"
              : uploadState === "error"
                ? "border-destructive/50 bg-destructive/5"
                : "border-muted-foreground/20 hover:border-primary/40 hover:bg-muted/30"
      }`}
    >
      {uploadState === "uploading" ? (
        <>
          {/* Pulsing background animation */}
          <div className="absolute inset-0 animate-pulse rounded-xl bg-primary/[0.02]" />

          {/* Animated phase icon */}
          <div className="relative">
            <div className="bg-primary/10 flex size-16 items-center justify-center rounded-2xl">
              <CurrentPhaseIcon
                size={32}
                variant="Bold"
                color="currentColor"
                className="text-primary animate-bounce"
              />
            </div>
          </div>

          {/* Phase text */}
          <div className="relative flex flex-col items-center gap-1">
            <p className="text-sm font-semibold">
              {LOADING_PHASES[loadingPhase].text}
            </p>
            <p className="text-muted-foreground text-xs">
              {LOADING_PHASES[loadingPhase].sub}
            </p>
          </div>

          {/* Progress bar */}
          <div className="relative w-full max-w-xs">
            <Progress value={progressValue} className="h-1.5" />
          </div>

          {/* File name */}
          {file && (
            <p className="text-muted-foreground relative text-[10px]">
              Processing: {file.name}
            </p>
          )}
        </>
      ) : uploadState === "done" ? (
        <>
          <div className="flex size-14 items-center justify-center rounded-2xl bg-green-100 dark:bg-green-950/30">
            <DocumentText1
              size={28}
              variant="Bold"
              color="currentColor"
              className="text-green-600 dark:text-green-400"
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-700 dark:text-green-300">
              CV parsed successfully!
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {file?.name}
            </p>
          </div>
          <Progress value={100} className="h-1 max-w-xs" />
        </>
      ) : (
        <>
          {file && uploadState === "error" ? (
            <div className="flex flex-col items-center gap-3">
              <div className="bg-destructive/10 flex size-14 items-center justify-center rounded-2xl">
                <CloseCircle
                  size={28}
                  variant="Bold"
                  color="currentColor"
                  className="text-destructive"
                />
              </div>
              <div>
                <p className="text-destructive max-w-xs text-sm font-semibold">
                  {errorMessage || "Failed to parse CV"}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {file.name}
                </p>
              </div>
              <button
                type="button"
                onClick={onClear}
                className="text-primary text-xs font-medium underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="bg-muted/60 flex size-14 items-center justify-center rounded-2xl">
                <DocumentUpload
                  size={28}
                  variant="Bulk"
                  color="currentColor"
                  className="text-muted-foreground/50"
                />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  Drag & drop your CV here
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  or click to browse — PDF only, max {maxSizeMb} MB
                </p>
              </div>
              <label className="bg-primary text-primary-foreground mt-1 cursor-pointer rounded-lg px-5 py-2.5 text-sm font-medium shadow-sm transition-all hover:opacity-90 hover:shadow-md">
                Browse Files
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleInputChange}
                  className="hidden"
                />
              </label>
            </>
          )}
        </>
      )}
    </div>
  )
}
