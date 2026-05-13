import { useState, useMemo, useCallback } from "react"
import {
  TickCircle,
  CloseCircle,
  Danger,
  Send2,
  Flash,
  InfoCircle,
  Clock,
} from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { OnboardingFooter } from "@/components/onboarding/OnboardingFooter"
import Header from "@/components/auth/Header"

const PROFICIENCY_LEVELS = [
  { value: 1, label: "Beginner" },
  { value: 2, label: "Elementary" },
  { value: 3, label: "Intermediate" },
  { value: 4, label: "Advanced" },
  { value: 5, label: "Expert" },
] as const

export function SkillMappingStep() {
  const store = useOnboardingStore()
  const isUpdateMode = store.mode === "update"

  // ── Unmapped selection state ───────────────────────────────────────────────
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const pendingUnmapped = useMemo(
    () => store.unmappedSkills.filter((u) => u.action === "pending"),
    [store.unmappedSkills],
  )

  const allPendingSelected =
    pendingUnmapped.length > 0 &&
    pendingUnmapped.every((u) => selected.has(u.name))

  const somePendingSelected =
    pendingUnmapped.some((u) => selected.has(u.name)) && !allPendingSelected

  const selectedCount = useMemo(
    () => pendingUnmapped.filter((u) => selected.has(u.name)).length,
    [pendingUnmapped, selected],
  )

  const toggleOne = useCallback((name: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(name)) {
        next.delete(name)
      } else {
        next.add(name)
      }
      return next
    })
  }, [])

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      if (pendingUnmapped.every((u) => prev.has(u.name))) {
        // Deselect all pending
        const next = new Set(prev)
        for (const u of pendingUnmapped) next.delete(u.name)
        return next
      }
      // Select all pending
      const next = new Set(prev)
      for (const u of pendingUnmapped) next.add(u.name)
      return next
    })
  }, [pendingUnmapped])

  const handleBulkRequest = useCallback(() => {
    for (const name of selected) {
      store.resolveUnmapped(name, "request")
    }
    setSelected(new Set())
  }, [selected, store])

  const allUnmappedResolved = store.unmappedSkills.every(
    (u) => u.action !== "pending",
  )

  // In update mode, allow continuing even with only already-owned skills
  const newSkillCount = store.mappedSkills.filter((s) => !s.alreadyOwned).length
  const canContinue = isUpdateMode
    ? (newSkillCount > 0 || store.mappedSkills.length > 0 || allUnmappedResolved)
    : (store.mappedSkills.length > 0 || allUnmappedResolved)

  // Split mapped skills for rendering
  const newMappedSkills = store.mappedSkills.filter((s) => !s.alreadyOwned)
  const ownedMappedSkills = store.mappedSkills.filter((s) => s.alreadyOwned)

  return (
    <div className="flex flex-1 flex-col gap-6">
      <Header
        title="Map Your Skills"
        subtitle={
          isUpdateMode
            ? "Skills already in your profile are shown as owned. Set proficiency for new skills extracted from your CV."
            : "Set proficiency levels for skills matched from your CV, and decide what to do with any that aren't yet in the company catalog."
        }
        align="left"
        icon={<Flash size={22} variant="Bold" color="currentColor" />}
      />

      {/* ── New Matched Skills (editable) ──────────────────────────── */}
      {newMappedSkills.length > 0 && (
        <div className="rounded-xl border p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="bg-primary/10 flex size-7 items-center justify-center rounded-lg">
              <TickCircle size={14} variant="Bold" className="text-primary" color="currentColor" />
            </div>
            <h3 className="text-sm font-bold">
              {isUpdateMode ? "New Skills to Add" : "Matched Skills"}
            </h3>
            <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[10px] font-semibold">
              {newMappedSkills.length}
            </span>
          </div>

          <p className="text-muted-foreground mb-3 text-xs">
            {isUpdateMode
              ? "These new skills will be added to your profile with CV_EXTRACTION origin. Set your proficiency level for each."
              : "These skills were automatically matched to the company taxonomy. Set your proficiency level for each."}
          </p>

          {/* Scrollable container */}
          <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
            {newMappedSkills.map((skill) => (
              <div
                key={skill.skill_id}
                className="bg-muted/30 flex items-center gap-3 rounded-lg px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Flash size={12} variant="Bold" color="currentColor" className="text-primary shrink-0" />
                    <p className="truncate text-sm font-medium">
                      {skill.skill_name}
                    </p>
                    {skill.extracted_name !== skill.skill_name && (
                      <span className="text-muted-foreground shrink-0 text-[10px]">
                        (from &quot;{skill.extracted_name}&quot;)
                      </span>
                    )}
                  </div>
                  {/* Proficiency selector */}
                  <div className="mt-1.5 flex items-center gap-1">
                    {PROFICIENCY_LEVELS.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() =>
                          store.updateSkillProficiency(skill.skill_id, value)
                        }
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                          skill.proficiency_level === value
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "bg-muted text-muted-foreground hover:bg-muted-foreground/10"
                        }`}
                        title={label}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => store.removeMapping(skill.skill_id)}
                  className="text-muted-foreground hover:text-destructive shrink-0 rounded p-1 transition-colors"
                  title="Remove skill"
                >
                  <CloseCircle size={14} color="currentColor" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Already Owned Skills (read-only, update mode only) ────── */}
      {isUpdateMode && ownedMappedSkills.length > 0 && (
        <div className="rounded-xl border border-dashed border-muted-foreground/30 p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="bg-muted/60 flex size-7 items-center justify-center rounded-lg">
              <TickCircle size={14} variant="Bold" className="text-muted-foreground" color="currentColor" />
            </div>
            <h3 className="text-muted-foreground text-sm font-bold">Already In Your Profile</h3>
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold">
              {ownedMappedSkills.length}
            </span>
          </div>

          <p className="text-muted-foreground mb-3 text-xs">
            These skills were found in your CV but you already have them in your profile. No action needed.
          </p>

          <div className="flex max-h-[200px] flex-col gap-1.5 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
            {ownedMappedSkills.map((skill) => (
              <div
                key={skill.skill_id}
                className="bg-muted/20 flex items-center gap-3 rounded-lg px-3 py-2 opacity-60 grayscale-[0.3]"
              >
                <TickCircle size={14} variant="Bold" className="text-green-500 shrink-0" color="currentColor" />
                <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                  {skill.skill_name}
                </span>
                <span className="text-muted-foreground text-[10px] font-medium uppercase tracking-wider">
                  Owned
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Unmapped Skills ──────────────────────────────────────────── */}
      {store.unmappedSkills.length > 0 && (
        <div className="rounded-xl border border-amber-200 p-4 dark:border-amber-900/50">
          {/* Header with bulk actions */}
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/40">
                <Danger size={14} variant="Bold" className="text-amber-500" color="currentColor" />
              </div>
              <h3 className="text-sm font-bold">Unrecognised Skills</h3>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                {store.unmappedSkills.length}
              </span>
            </div>

            {/* Bulk request button */}
            {selectedCount > 0 && (
              <Button
                type="button"
                size="sm"
                onClick={handleBulkRequest}
                className="h-7 gap-1.5 text-xs"
              >
                <Send2 size={12} color="currentColor" />
                Request Selected ({selectedCount})
              </Button>
            )}
          </div>

          {/* Explanation banner */}
          <div className="bg-amber-50/50 mb-3 flex items-start gap-2 rounded-lg border border-amber-200/50 px-3 py-2 dark:border-amber-900/30 dark:bg-amber-950/10">
            <InfoCircle size={14} color="currentColor" className="mt-px shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
              These skills weren't found in the company catalog. You can <strong>request HR to review</strong> them — if approved, they'll be added to the taxonomy and <strong>automatically appear on your profile</strong>.
            </p>
          </div>

          {/* Select All bar */}
          {pendingUnmapped.length > 0 && (
            <div className="bg-muted/40 mb-2 flex items-center gap-2.5 rounded-lg px-3 py-2">
              <Checkbox
                checked={allPendingSelected ? true : somePendingSelected ? "indeterminate" : false}
                onCheckedChange={toggleAll}
              />
              <span className="text-xs font-medium">
                {allPendingSelected
                  ? "Deselect all"
                  : `Select all pending (${pendingUnmapped.length})`}
              </span>
            </div>
          )}

          {/* Scrollable container */}
          <div className="flex max-h-[320px] flex-col gap-1.5 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
            {store.unmappedSkills.map((skill) => {
              const isPending = skill.action === "pending"
              const isRequested = skill.action === "request"
              const isSelected = selected.has(skill.name)

              return (
                <div
                  key={skill.name}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                    isSelected
                      ? "bg-primary/5 ring-primary/20 ring-1"
                      : "bg-muted/30"
                  }`}
                >
                  {/* Selection checkbox (only for pending) */}
                  {isPending ? (
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleOne(skill.name)}
                    />
                  ) : (
                    <div className="size-4" /> /* spacer for alignment */
                  )}

                  <span className="min-w-0 flex-1 truncate text-sm">{skill.name}</span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isRequested ? (
                      <span className="text-primary flex items-center gap-1.5 text-[10px] font-medium">
                        <Clock size={12} color="currentColor" />
                        Pending HR Approval
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-6 gap-1 text-[10px]"
                        onClick={() =>
                          store.resolveUnmapped(skill.name, "request")
                        }
                      >
                        <Send2 size={12} color="currentColor" />
                        Request
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        store.setUnmappedSkills(
                          store.unmappedSkills.filter(
                            (u) => u.name !== skill.name,
                          ),
                        )
                      }
                      className="text-muted-foreground hover:text-destructive rounded p-1 transition-colors"
                      title="Dismiss"
                    >
                      <CloseCircle size={14} color="currentColor" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {store.mappedSkills.length === 0 &&
        store.unmappedSkills.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-10">
            <div className="bg-muted/60 flex size-14 items-center justify-center rounded-2xl">
              <Flash size={28} variant="Bulk" color="currentColor" className="text-muted-foreground/40" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">No skills extracted</p>
              <p className="text-muted-foreground mt-1 text-xs">
                No skills were found in your CV. You can add them later from your dashboard.
              </p>
            </div>
          </div>
        )}

      <OnboardingFooter
        canContinue={canContinue}
        onNext={() => store.setStep("finalization")}
        nextLabel="Review & Submit"
      />
    </div>
  )
}
