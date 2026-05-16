import { CheckCircle2, Clock, Crown, Send } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/global/ConfirmDialog"
import type { MarketplaceRole } from "@/types/collaborator/project"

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
  const canApply =
    !isLead && !role.has_applied && remainingCapacity >= role.hours_per_week

  const insufficientCapacity =
    !isLead && !role.has_applied && remainingCapacity < role.hours_per_week

  const matchPercent =
    role.skills.length > 0
      ? Math.round((role.match_count / role.skills.length) * 100)
      : 0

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
                  <Crown className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Your Project
                  </span>
                </div>
              ) : role.has_applied ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 dark:bg-green-900/20">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                  <span className="text-xs font-semibold text-green-700 dark:text-green-300">
                    Applied
                  </span>
                </div>
              ) : (
                <Button

                  disabled={!canApply}
                  onClick={() => setShowConfirm(true)}
                  className="gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  Apply
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="border-border/30 flex flex-wrap gap-4 border-t px-5 pt-3 pb-4 text-sm">
          <div className="text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span className="font-medium">{role.hours_per_week}h/week</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-1.5">
            <span className="font-medium">{dateRange}</span>
          </div>
        </div>

        {/* Skills */}
        {role.skills.length > 0 && (
          <div className="border-border/30 border-t px-5 py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-muted-foreground text-xs font-medium">
                Required Skills
              </span>
              <span
                className={`text-xs font-semibold ${matchPercent === 100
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
                className={`h-full transition-all duration-300 ${matchPercent === 100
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
              <p className="mb-2 text-[11px] font-medium text-warning">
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
        description={`You're about to apply for "${role.title}". This will notify the project's HR manager for review.`}
        confirmText="Submit Application"
        successMessage="Application submitted"
        onConfirm={() => onApply(role.id)}
      />
    </>
  )
}
