import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { useCollaborator } from "@/hooks/query/collaborator/useCollaborator"
import { CvCard } from "@/components/collaborator/profile/CvCard"
import { CVPreview } from "@/components/collaborator/cv-analysis/CVPreview"
import ProfileSectionCard from "@/components/collaborator/profile/ProfileSectionCard"
import { LeftSectionSkeleton } from "@/components/skeleton/ProfileSkeleton"
import { Button } from "@/components/ui/button"
import { DocumentText, Eye } from "iconsax-react"
import { useAnalyseCv } from "@/hooks/query/collaborator/useCollaborator"
import { toast } from "react-hot-toast"
import type { CVAnalysis } from "@/types/cv-analysis"
import Loader from "@/components/svg/Loader"
import { getFileUrl } from "@/lib/file-url"

export const Route = createFileRoute(
  "/_protected/_collaborator/collaborator/my-cv",
)({
  component: MyCvPage,
})

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Fetch an existing CV from its backend URL and convert to a File object. */
async function fetchCvAsFile(cvUrl: string): Promise<File> {
  const fullUrl = getFileUrl(cvUrl)!
  const response = await fetch(fullUrl)
  if (!response.ok) throw new Error("Could not retrieve the CV file.")
  const blob = await response.blob()
  const filename = cvUrl.split("/").pop() || "cv.pdf"
  return new File([blob], filename, { type: "application/pdf" })
}

// ── Analysis section ──────────────────────────────────────────────────────────
type AnalysisSectionProps = {
  cvUrl: string
}

function CvAnalysisSection({ cvUrl }: AnalysisSectionProps) {
  const [result, setResult] = useState<CVAnalysis | null>(null)
  const analyseCv = useAnalyseCv()

  const runAnalysis = async (file: File) => {
    const toastId = toast.loading("Analysing your CV…")
    try {
      const data = await analyseCv.mutateAsync(file)
      setResult(data)
      toast.success("CV analysed!", { id: toastId })
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Analysis failed. Please try again."
      toast.error(message, { id: toastId })
    }
  }

  const handleAnalyseExisting = async () => {
    try {
      const file = await fetchCvAsFile(cvUrl)
      await runAnalysis(file)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not load CV file."
      toast.error(message)
    }
  }

  const handleReanalyse = () => {
    setResult(null)
    analyseCv.reset()
  }

  // ── Result ─────────────────────────────────────────────────────────────────
  if (result) {
    return <CVPreview data={result} onReanalyse={handleReanalyse} />
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (analyseCv.isPending) {
    return (
      <ProfileSectionCard className="flex flex-col items-center justify-center gap-4 p-10">
        <Loader />
        <p className="text-muted-foreground text-sm font-medium">
          Processing your CV&hellip; this may take 10–30 seconds.
        </p>
      </ProfileSectionCard>
    )
  }

  // ── Default: single button ─────────────────────────────────────────────────
  return (
    <>
      <Button
        className="w-full gap-2"
        variant="secondary"
        onClick={handleAnalyseExisting}
      >
        <Eye size="16" variant="Outline" color="currentColor" />
        Analyse CV with AI
      </Button>

      {analyseCv.isError && (
        <p className="text-destructive text-xs font-medium">
          {analyseCv.error instanceof Error
            ? analyseCv.error.message
            : "An unexpected error occurred."}
        </p>
      )}
    </>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
function MyCvPage() {
  const { data: collaborator, isLoading, isError } = useCollaborator()

  if (isLoading) return <LeftSectionSkeleton />

  if (isError || !collaborator) {
    return (
      <ProfileSectionCard>
        <p className="text-destructive p-6 text-sm font-medium">
          Failed to load profile.
        </p>
      </ProfileSectionCard>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {/* Page heading */}
      <div className="flex items-center gap-3">
        <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg">
          <DocumentText size="20" variant="Bold" color="currentColor" />
        </div>
        <div>
          <h1 className="text-foreground text-xl font-bold tracking-tight">
            My CV
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage your CV and use AI to extract structured profile data.
          </p>
        </div>
      </div>

      {/* CV management — upload / view / replace / delete / privacy */}
      <CvCard collaborator={collaborator} />

      {/* Analysis — only shown once a CV is uploaded */}
      {collaborator.cv_url && (
        <CvAnalysisSection
          cvUrl={collaborator.cv_url}
        />
      )}
    </div>
  )
}
