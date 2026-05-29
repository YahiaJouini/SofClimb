import { useState } from "react"
import {
  Award,
  Book1,
  Calendar,
  Crown,
  ExportSquare,
  Send2,
  ShieldTick,
  Star1,
  Teacher,
  TickCircle,
  Timer1,
  Warning2,
} from "iconsax-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import { useTrainingRecommendations } from "@/hooks/query/collaborator/useMarketplace"
import { useEnrollInTraining } from "@/hooks/mutations/collaborator/useTrainingCatalogMutations"
import { toast } from "react-hot-toast"
import type { MarketplaceRole } from "@/types/collaborator/project"

const MATCH_GATE = 80

type Props = {
  role: MarketplaceRole
  isLead: boolean
  remainingCapacity: number
  onApply: (roleId: number) => Promise<void>
}

export function MarketplaceRoleCard({
  role,
  isLead,
  remainingCapacity,
  onApply,
}: Props) {
  const [showConfirm, setShowConfirm] = useState(false)

  const matchPercent =
    role.skills.length > 0
      ? Math.round((role.match_count / role.skills.length) * 100)
      : 0

  const hasGap = !isLead && !role.has_applied && matchPercent < MATCH_GATE
  const canApply =
    !isLead && !role.has_applied && remainingCapacity >= role.hours_per_week
  const insufficientCapacity =
    !isLead && !role.has_applied && remainingCapacity < role.hours_per_week

  const {
    data: recommendations,
    isFetching,
    refetch,
  } = useTrainingRecommendations(role.id)

  const dateRange = (() => {
    const start = new Date(role.start_date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
    if (!role.end_date) return start
    const end = new Date(role.end_date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
    return `${start} – ${end}`
  })()

  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set())
  const [enrollingId, setEnrollingId] = useState<string | null>(null)
  const { mutateAsync: enrollInTraining } = useEnrollInTraining()

  const handleEnrollTraining = async (trainingId: string) => {
    setEnrollingId(trainingId)
    const toastId = toast.loading("Enrolling…")
    try {
      await enrollInTraining(trainingId)
      setEnrolledIds((prev) => new Set(prev).add(trainingId))
      toast.success("Successfully enrolled!", { id: toastId })
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to enroll."
      toast.error(message, { id: toastId })
    } finally {
      setEnrollingId(null)
    }
  }

  return (
    <>
      <div className="border-border bg-card overflow-hidden rounded-xl border transition-all duration-200 hover:shadow-md">
        {/* Header */}
        <div className="p-5 pb-0">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-foreground text-base font-semibold">
                {role.title}
              </h3>
              {role.description && (
                <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
                  {role.description}
                </p>
              )}
            </div>

            {/* Action Button Area */}
            <div className="shrink-0">
              {isLead ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 dark:bg-amber-900/20">
                  <Crown
                    size={14}
                    variant="Bold"
                    color="currentColor"
                    className="text-amber-500"
                  />
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Your Project
                  </span>
                </div>
              ) : role.has_applied ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 dark:bg-green-900/20">
                  <TickCircle
                    size={14}
                    variant="Bold"
                    color="currentColor"
                    className="text-green-600 dark:text-green-400"
                  />
                  <span className="text-xs font-semibold text-green-700 dark:text-green-300">
                    Applied
                  </span>
                </div>
              ) : (
                <Button
                  variant={hasGap ? "outline" : "default"}
                  disabled={!canApply}
                  onClick={() => setShowConfirm(true)}
                  className="gap-1.5"
                >
                  <Send2 size={14} variant="Bold" color="currentColor" />
                  Apply
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="border-border/30 flex flex-wrap gap-4 border-t px-5 pt-3 pb-4 text-sm">
          <div className="text-muted-foreground flex items-center gap-1.5">
            <Timer1 size={16} variant="Outline" color="currentColor" />
            <span className="font-medium">{role.hours_per_week}h/week</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-1.5">
            <Calendar size={16} variant="Outline" color="currentColor" />
            <span className="font-medium">{dateRange}</span>
          </div>
        </div>

        {/* Skills */}
        {role.skills.length > 0 && (
          <div className="border-border/30 border-t px-5 py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                <ShieldTick size={12} variant="Outline" color="currentColor" />
                Required Skills
              </span>
              <span
                className={`text-xs font-semibold ${
                  matchPercent === 100
                    ? "text-green-600 dark:text-green-400"
                    : matchPercent >= 50
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground"
                }`}
              >
                {role.match_count}/{role.skills.length} matched
              </span>
            </div>

            {/* Match Progress Bar */}
            <div className="bg-muted mb-3 h-1.5 overflow-hidden rounded-full">
              <div
                className={`h-full transition-all duration-300 ${
                  matchPercent === 100
                    ? "bg-green-500"
                    : matchPercent >= 50
                      ? "bg-amber-500"
                      : "bg-muted-foreground/40"
                }`}
                style={{ width: `${matchPercent}%` }}
              />
            </div>

            {/* Unverified skills notice */}
            {role.unverified_skill_count > 0 && (
              <p className="text-warning mb-2 text-[11px] font-medium">
                You have {role.unverified_skill_count} unverified skill
                {role.unverified_skill_count > 1 ? "s" : ""} that{" "}
                {role.unverified_skill_count > 1 ? "are" : "is"} not counting
                toward your score.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {role.skills.map((skill) => (
                <Badge
                  key={skill.id}
                  variant="secondary"
                  className="text-xs font-medium"
                >
                  {skill.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* ── Smart Gate: Skill Gap Section ───────────────────────────────── */}
        {hasGap && role.missing_skills.length > 0 && (
          <div className="border-warning/20 bg-warning/5 border-t px-5 py-4">
            {/* Gap header */}
            <div className="mb-3 flex items-center gap-2">
              <Warning2
                size={14}
                variant="Bold"
                color="currentColor"
                className="text-warning shrink-0"
              />
              <span className="text-warning text-xs font-semibold">
                Skill Gap Detected — {role.missing_skills.length} skill
                {role.missing_skills.length !== 1 ? "s" : ""} missing
              </span>
            </div>

            {/* Missing skill badges (amber/warning — opportunity, not error) */}
            <div className="mb-4 flex flex-wrap gap-1.5">
              {role.missing_skills.map((skill) => (
                <span
                  key={skill.id}
                  className="border-warning/30 bg-warning/10 text-warning inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium"
                >
                  {skill.name}
                </span>
              ))}
            </div>

            {/* Trigger / Loading / Results */}
            {!recommendations && !isFetching && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full gap-2 text-xs font-semibold"
                onClick={() => refetch()}
              >
                <Star1
                  size={14}
                  variant="Bold"
                  color="currentColor"
                  className="text-primary"
                />
                Recommend Trainings to Qualify
              </Button>
            )}

            {isFetching && (
              <div className="flex flex-col gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="bg-background rounded-lg border p-3">
                    <Skeleton className="mb-2 h-4 w-3/4" />
                    <Skeleton className="mb-2 h-3 w-full" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            )}

            {recommendations && recommendations.recommendations.length > 0 && (
              <div className="flex flex-col gap-3">
                <p className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase">
                  <Book1 size={11} variant="Outline" color="currentColor" />
                  Recommended Trainings
                </p>
                {recommendations.recommendations.map((training) => {
                  const isEnrolled = enrolledIds.has(training.id)
                  const isEnrolling = enrollingId === training.id

                  return (
                    <div
                      key={training.id}
                      className="bg-background rounded-lg border p-3 transition-shadow hover:shadow-sm"
                    >
                      {/* Training title + type + link */}
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Award
                            size={14}
                            variant="Bold"
                            color="currentColor"
                            className="text-primary shrink-0"
                          />
                          <span className="text-foreground truncate text-sm font-semibold">
                            {training.title}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium"
                          >
                            {training.training_type === "INTERNAL"
                              ? "Internal"
                              : "External"}
                          </Badge>
                          {isEnrolled && training.url && (
                            <a
                              href={training.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80 transition-colors"
                            >
                              <ExportSquare
                                size={13}
                                variant="Outline"
                                color="currentColor"
                              />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Matched gap skills */}
                      {training.matched_skills.length > 0 && (
                        <div className="mb-2 flex flex-wrap gap-1">
                          {training.matched_skills.map((skill) => (
                            <span
                              key={skill.id}
                              className="border-primary/20 bg-primary/5 text-primary inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium"
                            >
                              <TickCircle
                                size={9}
                                variant="Bold"
                                color="currentColor"
                              />
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* AI justification */}
                      {training.ai_justification && (
                        <p className="text-muted-foreground text-[11px] leading-relaxed italic">
                          {training.ai_justification}
                        </p>
                      )}

                      {/* Enrollment action */}
                      <div className="mt-3">
                        {isEnrolled ? (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-green-600 dark:text-green-400">
                            <TickCircle
                              size={12}
                              variant="Bold"
                              color="currentColor"
                            />
                            Enrolled
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            className="h-7 w-full gap-1.5 text-xs"
                            onClick={() =>
                              handleEnrollTraining(training.id)
                            }
                            disabled={isEnrolling}
                          >
                            {isEnrolling ? (
                              <>Enrolling…</>
                            ) : (
                              <>
                                <Teacher
                                  size={12}
                                  variant="Outline"
                                  color="currentColor"
                                />
                                Enroll Now
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {recommendations &&
              recommendations.recommendations.length === 0 && (
                <p className="text-muted-foreground text-center text-xs">
                  No catalog trainings found for these skills yet.
                </p>
              )}
          </div>
        )}

        {/* Capacity Warning */}
        {insufficientCapacity && (
          <div className="border-t border-amber-200/50 bg-amber-50/50 px-5 py-3 dark:border-amber-800/50 dark:bg-amber-900/20">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
              You have {remainingCapacity}h/week available but this role
              requires {role.hours_per_week}h/week.
            </p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        resourceName="Application"
        title="Apply to this role?"
        description={`You're about to apply for "${role.title}". This will notify the project's Talent Manager for review.`}
        confirmText="Submit Application"
        successMessage="Application submitted"
        onConfirm={() => onApply(role.id)}
      />
    </>
  )
}
