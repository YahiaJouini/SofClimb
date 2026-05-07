import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import ProfileSectionCard from "@/components/collaborator/profile/ProfileSectionCard"
import { JobCard } from "./JobCard"
import { JobListSkeleton } from "./JobListSkeleton"
import { useRecommendJobs } from "@/hooks/query/collaborator/useJobRecommendation"
import type {
  CandidateSkills,
  JobRecommendationResponse,
} from "@/types/job-recommendation"
import { Lamp, Warning2 } from "iconsax-react"
import { RefreshCw } from "lucide-react"
import { toast } from "react-hot-toast"

type Props = {
  /** Pre-filled from CV analysis or collaborator profile. */
  defaultSkills?: CandidateSkills
  defaultExperienceYears?: number
  defaultSummary?: string
}

/**
 * JobRecommendationPanel
 *
 * Orchestrates the entire recommendation UX:
 *   idle     → "Generate" button
 *   loading  → skeleton grid
 *   result   → job grid + profile summary card
 *   error    → friendly error + retry
 */
export function JobRecommendationPanel({
  defaultSkills = { technical: [], tools: [], soft: [] },
  defaultExperienceYears = 0,
  defaultSummary = "",
}: Props) {
  const [result, setResult] = useState<JobRecommendationResponse | null>(null)
  const recommend = useRecommendJobs()

  const handleGenerate = async () => {
    if (
      defaultSkills.technical.length === 0 &&
      defaultSkills.tools.length === 0
    ) {
      toast.error("Please analyse your CV first to extract your skills.")
      return
    }

    const toastId = toast.loading("Finding your best job matches…")
    try {
      const data = await recommend.mutateAsync({
        skills: defaultSkills,
        experience_years: defaultExperienceYears,
        summary: defaultSummary,
      })
      setResult(data)
      toast.success(
        `Found ${data.jobs.length} personalised matches!`,
        { id: toastId },
      )
    } catch {
      toast.error("Failed to generate recommendations. Please try again.", {
        id: toastId,
      })
    }
  }

  const handleReset = () => {
    setResult(null)
    recommend.reset()
  }

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (recommend.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-muted-foreground text-sm">
          Analysing your profile and finding the best matches…
        </p>
        <JobListSkeleton />
      </div>
    )
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (recommend.isError) {
    return (
      <ProfileSectionCard className="flex flex-col items-center gap-4 p-10 text-center">
        <div className="bg-destructive/10 flex size-12 items-center justify-center rounded-full">
          <Warning2 size="22" variant="Bold" className="text-destructive" />
        </div>
        <div>
          <p className="text-foreground text-sm font-semibold">
            Recommendation failed
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {recommend.error instanceof Error
              ? recommend.error.message
              : "An unexpected error occurred."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleGenerate}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </ProfileSectionCard>
    )
  }

  // ── Result ──────────────────────────────────────────────────────────────────
  if (result) {
    return (
      <div className="flex flex-col gap-6">
        {/* Profile analysis summary */}
        <ProfileSectionCard className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">
              Your AI Profile
            </span>
            <p className="text-foreground text-sm leading-relaxed max-w-xl">
              {result.profile.summary}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {result.profile.seniority}
            </Badge>
            {result.profile.domains.map((d) => (
              <Badge key={d} variant="outline" className="text-xs">
                {d}
              </Badge>
            ))}
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground ml-auto text-xs"
            onClick={handleReset}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        </ProfileSectionCard>

        {/* Jobs grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {result.jobs.map((job) => (
            <JobCard
              key={job.title}
              job={job}
              candidateSkills={defaultSkills}
              experienceYears={defaultExperienceYears}
              candidateSummary={defaultSummary}
            />
          ))}
        </div>
      </div>
    )
  }

  // ── Idle ─────────────────────────────────────────────────────────────────────
  return (
    <ProfileSectionCard className="flex flex-col items-center gap-5 p-10 text-center">
      <div className="bg-primary/10 text-primary flex size-14 items-center justify-center rounded-2xl">
        <Lamp size="28" variant="Bold" color="currentColor" />
      </div>
      <div>
        <h2 className="text-foreground text-base font-bold">
          Discover Your Best-Fit Jobs
        </h2>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed">
          Our AI analyses your skills and experience to generate personalised
          job matches — ranked by compatibility score.
        </p>
      </div>
      <Button onClick={handleGenerate} className="gap-2 px-6">
        <Lamp size="16" variant="Bold" color="currentColor" />
        Generate My Job Matches
      </Button>
    </ProfileSectionCard>
  )
}
