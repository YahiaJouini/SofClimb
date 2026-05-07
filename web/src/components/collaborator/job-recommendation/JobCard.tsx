import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Briefcase, Code, Warning2, TickCircle, MessageText } from "iconsax-react"
import { JobScoreRing } from "./JobScoreRing"
import { useExplainJobMatch } from "@/hooks/query/collaborator/useJobRecommendation"
import type { ScoredJob, CandidateSkills } from "@/types/job-recommendation"
import Loader from "@/components/svg/Loader"
import { cn } from "@/lib/utils"

type Props = {
  job: ScoredJob
  candidateSkills: CandidateSkills
  experienceYears: number
  candidateSummary?: string
}

function scoreLabel(score: number) {
  if (score >= 80) return { text: "Excellent match", className: "text-emerald-600 dark:text-emerald-400" }
  if (score >= 60) return { text: "Good match", className: "text-blue-600 dark:text-blue-400" }
  if (score >= 40) return { text: "Partial match", className: "text-amber-600 dark:text-amber-400" }
  return { text: "Low match", className: "text-destructive" }
}

export function JobCard({ job, candidateSkills, experienceYears, candidateSummary }: Props) {
  const [open, setOpen] = useState(false)
  const explain = useExplainJobMatch()

  const { text: matchText, className: matchClass } = scoreLabel(job.score)

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    // Fetch explanation when dialog first opens
    if (next && !explain.data && !explain.isPending) {
      explain.mutate({
        job_title: job.title,
        job_description: job.description,
        required_skills: job.required_skills,
        candidate_skills: candidateSkills,
        experience_years: experienceYears,
        candidate_summary: candidateSummary ?? "",
      })
    }
  }

  return (
    <>
      {/* ── Card ───────────────────────────────────────────────────────────── */}
      <div className="border-border/60 hover:border-border hover:bg-secondary/20 group flex flex-col gap-4 rounded-xl border bg-card p-5 transition-all duration-200">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
              <Briefcase size="18" variant="Bold" color="currentColor" />
            </div>
            <div>
              <h3 className="text-foreground text-sm font-bold leading-snug">
                {job.title}
              </h3>
              <Badge variant="secondary" className="mt-1 text-[10px] uppercase tracking-wider">
                {job.required_skills[0] ?? "Technical"}
              </Badge>
            </div>
          </div>
          <JobScoreRing score={job.score} size="sm" />
        </div>

        {/* Score label + progress bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className={cn("text-xs font-semibold", matchClass)}>
              {matchText}
            </span>
            <span className="text-muted-foreground text-xs">{job.score}%</span>
          </div>
          <Progress value={job.score} className="h-1.5" />
        </div>

        {/* Description preview */}
        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
          {job.description}
        </p>

        {/* Missing skills pills */}
        {job.missing_skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {job.missing_skills.slice(0, 3).map((s) => (
              <Badge key={s} variant="destructive" className="text-[10px]">
                Missing: {s}
              </Badge>
            ))}
            {job.missing_skills.length > 3 && (
              <Badge variant="outline" className="text-[10px]">
                +{job.missing_skills.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* CTA */}
        <Button
          size="sm"
          variant="secondary"
          className="w-full mt-1"
          onClick={() => handleOpenChange(true)}
        >
          View Details & AI Explanation
        </Button>
      </div>

      {/* ── Detail Dialog ───────────────────────────────────────────────────── */}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-border border-b px-6 py-4">
            <div className="flex items-center justify-between gap-4 pr-8">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <Briefcase size="18" variant="Bold" color="currentColor" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold">
                    {job.title}
                  </DialogTitle>
                  <span className={cn("text-xs font-semibold", matchClass)}>
                    {matchText} · {job.score}%
                  </span>
                </div>
              </div>
              <JobScoreRing score={job.score} size="md" />
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-6 px-6 py-5">
            {/* Description */}
            <section>
              <h4 className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                <Briefcase size="12" variant="Outline" color="currentColor" />
                Role Overview
              </h4>
              <p className="text-foreground text-sm leading-relaxed">{job.description}</p>
            </section>

            {/* Required skills */}
            <section>
              <h4 className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                <Code size="12" variant="Outline" color="currentColor" />
                Required Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {job.required_skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs">
                    {s}
                  </Badge>
                ))}
              </div>
            </section>

            {/* Tools */}
            {job.tools.length > 0 && (
              <section>
                <h4 className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                  <Code size="12" variant="Outline" color="currentColor" />
                  Tools & Platforms
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.tools.map((t) => (
                    <Badge key={t} variant="outline" className="text-xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Why this job fits */}
            <section className="bg-primary/5 border-primary/20 rounded-lg border p-4">
              <h4 className="text-primary mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                <TickCircle size="12" variant="Bold" color="currentColor" />
                Why This Job Fits You
              </h4>
              <p className="text-foreground text-sm leading-relaxed">{job.why_this_job_fits}</p>
            </section>

            {/* Missing skills */}
            {job.missing_skills.length > 0 && (
              <section className="bg-destructive/5 border-destructive/20 rounded-lg border p-4">
                <h4 className="text-destructive mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                  <Warning2 size="12" variant="Bold" color="currentColor" />
                  Skill Gaps ({job.missing_skills.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.missing_skills.map((s) => (
                    <Badge key={s} variant="destructive" className="text-xs">
                      {s}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* AI Explanation */}
            <section>
              <h4 className="text-muted-foreground mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
                <MessageText size="12" variant="Outline" color="currentColor" />
                AI Career Coach Explanation
              </h4>

              {explain.isPending && (
                <div className="flex flex-col items-center gap-3 py-8">
                  <Loader />
                  <p className="text-muted-foreground text-xs">
                    Generating personalised explanation…
                  </p>
                </div>
              )}

              {explain.isError && (
                <div className="bg-destructive/5 rounded-lg p-4 text-center">
                  <p className="text-destructive text-sm">
                    Could not load explanation.
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-2"
                    onClick={() => explain.mutate({
                      job_title: job.title,
                      job_description: job.description,
                      required_skills: job.required_skills,
                      candidate_skills: candidateSkills,
                      experience_years: experienceYears,
                      candidate_summary: candidateSummary ?? "",
                    })}
                  >
                    Retry
                  </Button>
                </div>
              )}

              {explain.data && (
                <div className="bg-muted/40 rounded-lg p-4">
                  <p className="text-foreground whitespace-pre-line text-sm leading-relaxed">
                    {explain.data.explanation}
                  </p>
                </div>
              )}
            </section>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
