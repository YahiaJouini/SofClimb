import { useCallback, useRef, useState } from "react"
import { Teacher, Briefcase, Award, Flash } from "iconsax-react"
import { toast } from "react-hot-toast"
import { AxiosError } from "axios"
import axios from "axios"

import { useOnboardingStore } from "@/store/onboarding"
import { useCvParseMutation } from "@/hooks/mutations/collaborator/useCvParseMutation"
import { useUploadMedia } from "@/hooks/mutations/useUploadMutations"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"
import { CvDropZone, type UploadState } from "@/components/global/CvDropZone"
import { DocumentUpload } from "iconsax-react"

export function CvUploadStep() {
  const { setCvParseResult, setCvUrl, setStep } = useOnboardingStore()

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
        const [urlResponse, result] = await Promise.all([
          uploadMutation.mutateAsync(selectedFile),
          parseMutation.mutateAsync({
            file: selectedFile,
            signal: controller.signal,
          }),
        ])

        setCvUrl(urlResponse)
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
    [
      abortParse,
      parseMutation,
      uploadMutation,
      setCvParseResult,
      setCvUrl,
      setStep,
    ],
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
        title="Upload Your CV"
        subtitle="Our AI reads your resume and automatically extracts education, experience, certifications, and skills. You'll review and edit everything before anything is saved."
        align="left"
        icon={<DocumentUpload size={22} variant="Bold" color="currentColor" />}
      />

      {/* What gets extracted */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: Teacher, label: "Education", desc: "Degrees & institutions" },
          { icon: Briefcase, label: "Experience", desc: "Roles & companies" },
          { icon: Flash, label: "Skills", desc: "Mapped to company catalog" },
          {
            icon: Award,
            label: "Certifications",
            desc: "Certificates & trainings",
          },
        ].map(({ icon: Icon, label, desc }) => (
          <div
            key={label}
            className="bg-muted/30 flex flex-col gap-1.5 rounded-xl border px-4 py-3"
          >
            <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
              <Icon size={16} variant="Bold" color="currentColor" />
            </div>
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-muted-foreground text-xs">{desc}</p>
          </div>
        ))}
      </div>

      <CvDropZone
        file={file}
        uploadState={uploadState}
        errorMessage={errorMessage}
        onFileAccepted={handleFileAccepted}
        onClear={clearFile}
        maxSizeMb={10}
      />

      <OnboardingFooter
        canContinue={uploadState === "done"}
        onNext={() => setStep("basic-info")}
        onBeforeBack={abortParse}
      />
    </div>
  )
}
