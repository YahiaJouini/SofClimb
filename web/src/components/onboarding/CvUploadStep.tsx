import { useCallback, useRef, useState } from "react"
import {
  DocumentUpload,
  DocumentText1,
  CloseCircle,
} from "iconsax-react"
import { toast } from "react-hot-toast"
import { AxiosError } from "axios"
import axios from "axios"

import { useOnboardingStore } from "@/store/onboarding"
import { parseCv } from "@/api/collaborator/cv-parse"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"

type UploadState = "idle" | "uploading" | "done" | "error"

export function CvUploadStep() {
  const { setCvParseResult, setStep } = useOnboardingStore()

  const [file, setFile] = useState<File | null>(null)
  const [uploadState, setUploadState] = useState<UploadState>("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [dragActive, setDragActive] = useState(false)

  // AbortController for cancelling in-flight parse requests
  const abortRef = useRef<AbortController | null>(null)

  const abortParse = () => {
    abortRef.current?.abort()
    abortRef.current = null
  }

  const handleFile = useCallback(
    async (selectedFile: File) => {
      if (selectedFile.type !== "application/pdf") {
        toast.error("Only PDF files are accepted.")
        return
      }

      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error("File exceeds 10 MB limit.")
        return
      }

      // Abort any previous request
      abortParse()
      const controller = new AbortController()
      abortRef.current = controller

      setFile(selectedFile)
      setUploadState("uploading")
      setErrorMessage("")

      try {
        const result = await parseCv(selectedFile, controller.signal)
        setCvParseResult(result)
        setUploadState("done")
        toast.success("CV parsed successfully!")

        // Auto-advance after a brief delay
        setTimeout(() => setStep("basic-info"), 800)
      } catch (err) {
        // Gracefully handle abort
        if (
          axios.isCancel(err) ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          setUploadState("idle")
          setFile(null)
          return
        }

        setUploadState("error")
        const msg =
          err instanceof AxiosError
            ? err.response?.data?.message ||
              err.response?.data?.detail ||
              "Failed to parse CV."
            : "Failed to parse CV."
        setErrorMessage(msg)
        toast.error(msg)
      }
    },
    [setCvParseResult, setStep],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragActive(false)
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) handleFile(droppedFile)
    },
    [handleFile],
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) handleFile(selected)
  }

  const clearFile = () => {
    abortParse()
    setFile(null)
    setUploadState("idle")
    setErrorMessage("")
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      <Header
        title="Upload your CV"
        subtitle="We'll extract your education, experience, certifications, and skills automatically."
      />

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
          dragActive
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
            <div className="text-primary flex size-10 animate-pulse items-center justify-center">
              <DocumentUpload
                size={40}
                variant="Bulk"
                className="animate-bounce"
                color="currentColor"
              />
            </div>
            <p className="text-sm font-medium">Extracting profile data…</p>
            <p className="text-muted-foreground text-xs">
              This may take up to 30 seconds
            </p>
          </>
        ) : uploadState === "done" ? (
          <>
            <DocumentText1
              size={40}
              variant="Bold"
              className="text-green-600 dark:text-green-400"
              color="currentColor"
            />
            <p className="text-sm font-medium text-green-700 dark:text-green-300">
              CV parsed successfully!
            </p>
            <p className="text-muted-foreground text-xs">{file?.name}</p>
          </>
        ) : (
          <>
            {file && uploadState === "error" ? (
              <div className="flex flex-col items-center gap-2">
                <CloseCircle
                  size={40}
                  variant="Bold"
                  className="text-destructive"
                  color="currentColor"
                />
                <p className="text-destructive max-w-xs text-sm font-medium">
                  {errorMessage || "Failed to parse CV"}
                </p>
                <button
                  type="button"
                  onClick={clearFile}
                  className="text-primary text-xs underline"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <DocumentUpload
                  size={40}
                  variant="Bulk"
                  className="text-muted-foreground/50"
                  color="currentColor"
                />
                <div>
                  <p className="text-sm font-medium">
                    Drag & drop your CV here
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    or click to browse — PDF only, max 10 MB
                  </p>
                </div>
                <label className="bg-primary text-primary-foreground mt-2 cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90">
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

      <OnboardingFooter
        canContinue={uploadState === "done"}
        onNext={() => setStep("basic-info")}
        onBeforeBack={abortParse}
      />
    </div>
  )
}
