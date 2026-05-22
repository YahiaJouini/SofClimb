import { useCallback, useRef, useState } from "react"
import { DocumentText, TickCircle } from "iconsax-react"
import { toast } from "react-hot-toast"
import { AxiosError } from "axios"
import axios from "axios"

import { useCvProfileUpdateStore } from "@/store/cvProfileUpdate"
import { useCvParseMutation } from "@/hooks/mutations/collaborator/useCvParseMutation"
import { useUploadMedia } from "@/hooks/mutations/useUploadMutations"
import { CvDropZone, type UploadState } from "@/components/global/CvDropZone"
import Header from "@/components/auth/Header"

export function UpdateUploadStep() {
  const store = useCvProfileUpdateStore()

  const [file, setFile] = useState<File | null>(null)
  const [uploadState, setUploadState] = useState<UploadState>("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const abortRef = useRef<AbortController | null>(null)
  const parseMutation = useCvParseMutation()
  const uploadMutation = useUploadMedia()

  const abortParse = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
  }, [])

  const handleFileAccepted = useCallback(
    async (selectedFile: File) => {
      if (selectedFile.type !== "application/pdf") {
        toast.error("Only PDF files are supported.")
        return
      }

      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error("File size must be under 5MB.")
        return
      }

      abortParse()
      const controller = new AbortController()
      abortRef.current = controller

      setFile(selectedFile)
      setUploadState("uploading")
      setErrorMessage("")

      const toastId = toast.loading("Processing your CV (this may take a minute)…")

      // Build sections array from store selections
      const selectedSections = Object.entries(store.selectedSections)
        .filter(([, v]) => v)
        .map(([k]) => k)

      try {
        const [urlResponse, parseResult] = await Promise.all([
          uploadMutation.mutateAsync(selectedFile),
          parseMutation.mutateAsync({
            file: selectedFile,
            signal: controller.signal,
            sections: selectedSections,
          }),
        ])

        store.setCvUrl(urlResponse)
        store.setCvParseResult(parseResult)
        store.applySelectedSections()
        
        setUploadState("done")
        toast.success("CV parsed successfully!", { id: toastId })

        // Auto-advance
        setTimeout(() => store.goNext(), 800)
      } catch (err: any) {
        // Gracefully handle abort
        if (
          axios.isCancel(err) ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          setUploadState("idle")
          setFile(null)
          toast.dismiss(toastId)
          return
        }

        setUploadState("error")
        const msg =
          err instanceof AxiosError
            ? err.response?.data?.message ||
              err.response?.data?.detail ||
              "Failed to process CV"
            : "Failed to process CV"
        setErrorMessage(msg)
        toast.error(msg, { id: toastId })
      }
    },
    [abortParse, parseMutation, uploadMutation, store],
  )

  const clearFile = useCallback(() => {
    abortParse()
    setFile(null)
    setUploadState("idle")
    setErrorMessage("")
  }, [abortParse])

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Upload CV"
        subtitle="Upload your latest CV. Our AI will extract your education, experience, and skills to update your profile automatically."
        align="left"
        icon={<DocumentText size={22} variant="Bold" color="currentColor" />}
      />

      <CvDropZone
        file={file}
        uploadState={uploadState}
        errorMessage={errorMessage}
        onFileAccepted={handleFileAccepted}
        onClear={clearFile}
        maxSizeMb={5}
      />

      <div className="bg-muted/40 rounded-xl p-4">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What happens next?
        </h4>
        <ul className="flex flex-col gap-2">
          <li className="flex items-center gap-2 text-sm">
            <TickCircle size={16} variant="Bold" className="text-green-500" color="currentColor" />
            <span>AI extracts your timeline and maps your skills to our taxonomy</span>
          </li>
          <li className="flex items-center gap-2 text-sm">
            <TickCircle size={16} variant="Bold" className="text-green-500" color="currentColor" />
            <span>You review and adjust the extracted data</span>
          </li>
          <li className="flex items-center gap-2 text-sm">
            <TickCircle size={16} variant="Bold" className="text-green-500" color="currentColor" />
            <span>Your profile is instantly updated with precise tracking</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
