import { useState } from "react"
import { toast } from "react-hot-toast"
import { useAnalyseCv } from "@/hooks/query/collaborator/useCollaborator"
import type { CVAnalysis } from "@/types/cv-analysis"
import { CVUpload } from "./CVUpload"
import { CVPreview } from "./CVPreview"
import Loader from "@/components/svg/Loader"

/**
 * CVAnalysisPanel
 *
 * Orchestrates the full upload → analyse → display flow.
 * Designed to be embedded inside a Sheet — no card wrapper,
 * no redundant header (the Sheet provides those).
 *
 * States:
 *   idle    — upload zone + description shown
 *   loading — spinner shown
 *   result  — CVPreview rendered with structured data
 */
export function CVAnalysisPanel() {
  const [result, setResult] = useState<CVAnalysis | null>(null)
  const analyseCv = useAnalyseCv()

  const handleAnalyse = async (file: File) => {
    const toastId = toast.loading("Analysing your CV…")
    try {
      const data = await analyseCv.mutateAsync(file)
      setResult(data)
      toast.success("CV analysed successfully!", { id: toastId })
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Analysis failed. Please try again."
      toast.error(message, { id: toastId })
    }
  }

  const handleReanalyse = () => {
    setResult(null)
    analyseCv.reset()
  }

  // ── Result view ───────────────────────────────────────────────────────────
  if (result) {
    return <CVPreview data={result} onReanalyse={handleReanalyse} />
  }

  // ── Upload / loading view ─────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted-foreground text-sm leading-relaxed">
        Upload your CV and our AI will extract your skills, experience, and
        education into a structured profile. Processing takes 10–30 seconds.
      </p>

      {analyseCv.isPending ? (
        <div className="flex flex-col items-center justify-center gap-4 py-16">
          <Loader />
          <p className="text-muted-foreground text-sm font-medium">
            Processing your CV&hellip;
          </p>
        </div>
      ) : (
        <CVUpload onAnalyse={handleAnalyse} isLoading={analyseCv.isPending} />
      )}

      {analyseCv.isError && (
        <p className="text-destructive text-xs font-medium">
          {analyseCv.error instanceof Error
            ? analyseCv.error.message
            : "An unexpected error occurred."}
        </p>
      )}
    </div>
  )
}
