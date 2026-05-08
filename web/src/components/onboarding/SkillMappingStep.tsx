import {
  TickCircle,
  CloseCircle,
  Danger,
  Send2,
} from "iconsax-react"

import { useOnboardingStore } from "@/store/onboarding"
import { Button } from "@/components/ui/button"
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

  const allUnmappedResolved = store.unmappedSkills.every(
    (u) => u.action !== "pending",
  )

  const canContinue =
    store.mappedSkills.length > 0 || allUnmappedResolved

  return (
    <div className="mx-auto flex w-full flex-col gap-5">
      <Header
        title="Map Your Skills"
        subtitle="Set your proficiency level for matched skills and resolve any unrecognised ones."
      />

      {/* ── Mapped Skills ───────────────────────────────────────────── */}
      {store.mappedSkills.length > 0 && (
        <div className="rounded-lg border p-4">
          <div className="mb-3 flex items-center gap-2">
            <TickCircle size={16} variant="Bold" className="text-primary" color="currentColor" />
            <h3 className="text-sm font-semibold">Matched Skills</h3>
            <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[10px] font-semibold">
              {store.mappedSkills.length}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {store.mappedSkills.map((skill) => (
              <div
                key={skill.skill_id}
                className="bg-muted/30 flex items-center gap-3 rounded-md px-3 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">
                      {skill.skill_name}
                    </p>
                    {skill.extracted_name !== skill.skill_name && (
                      <span className="text-muted-foreground text-[10px]">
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
                            ? "bg-primary text-primary-foreground"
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
                  className="text-muted-foreground hover:text-destructive shrink-0 rounded p-1"
                  title="Remove skill"
                >
                  <CloseCircle size={14} color="currentColor" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Unmapped Skills ──────────────────────────────────────────── */}
      {store.unmappedSkills.length > 0 && (
        <div className="rounded-lg border border-amber-200 p-4 dark:border-amber-900/50">
          <div className="mb-3 flex items-center gap-2">
            <Danger size={16} variant="Bold" className="text-amber-500" color="currentColor" />
            <h3 className="text-sm font-semibold">Unrecognised Skills</h3>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
              {store.unmappedSkills.length}
            </span>
          </div>
          <p className="text-muted-foreground mb-3 text-xs">
            These skills could not be matched to the company taxonomy. You can
            request HR to add them.
          </p>

          <div className="flex flex-col gap-1.5">
            {store.unmappedSkills.map((skill) => (
              <div
                key={skill.name}
                className="bg-muted/30 flex items-center justify-between rounded-md px-3 py-2"
              >
                <span className="text-sm">{skill.name}</span>
                <div className="flex items-center gap-1.5">
                  {skill.action === "request" ? (
                    <span className="text-primary flex items-center gap-1 text-[10px] font-medium">
                      <Send2 size={12} color="currentColor" />
                      Requested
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
                    className="text-muted-foreground hover:text-destructive rounded p-1"
                    title="Dismiss"
                  >
                    <CloseCircle size={14} color="currentColor" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {store.mappedSkills.length === 0 &&
        store.unmappedSkills.length === 0 && (
          <div className="text-muted-foreground py-8 text-center text-sm">
            No skills were extracted from your CV.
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
