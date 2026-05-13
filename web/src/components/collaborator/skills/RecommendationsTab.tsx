import { useState, useMemo, useEffect } from "react"
import { Magicpen, Refresh, InfoCircle, Warning2 } from "iconsax-react"
import { toast } from "react-hot-toast"

import { DataTable } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/global/SearchInput"
import { ProficiencyDrawer } from "./ProficiencyDrawer"
import {
  getRecommendationColumns,
  type RecommendationRow,
} from "./recommendations-columns"

import {
  useSkillRecommendations,
  useInvalidateRecommendations,
} from "@/hooks/query/collaborator/useRecommendations"
import { useAddSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"

// ── Multi-phase loading messages ─────────────────────────────────────────────

const LOADING_PHASES = [
  "Analyzing your profile...",
  "Cross-referencing HR master taxonomy...",
  "Evaluating skill gaps...",
  "Formulating personalised insights...",
] as const

const PHASE_INTERVAL_MS = 8_000

function useLoadingPhase(isLoading: boolean) {
  const [phaseIndex, setPhaseIndex] = useState(0)

  useEffect(() => {
    if (!isLoading) {
      setPhaseIndex(0)
      return
    }

    const interval = setInterval(() => {
      setPhaseIndex((prev) =>
        prev < LOADING_PHASES.length - 1 ? prev + 1 : prev,
      )
    }, PHASE_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [isLoading])

  return LOADING_PHASES[phaseIndex]
}

// ── Main Component ───────────────────────────────────────────────────────────

export function RecommendationsTab() {
  const { data, isFetching, isError } = useSkillRecommendations()
  const invalidate = useInvalidateRecommendations()
  const { mutateAsync: addSkills } = useAddSkills()

  const [search, setSearch] = useState<string | null>(null)
  const [drawerRec, setDrawerRec] = useState<RecommendationRow | null>(null)
  const [addingSkillId, setAddingSkillId] = useState<number | null>(null)

  const loadingMessage = useLoadingPhase(isFetching)

  // Client-side search filter (dataset is small, fully in memory)
  const filteredRecommendations = useMemo(() => {
    const recs = data?.recommendations ?? []
    if (!search) return recs
    const q = search.toLowerCase()
    return recs.filter(
      (r) =>
        r.skill_name.toLowerCase().includes(q) ||
        r.category_name.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q),
    )
  }, [data?.recommendations, search])

  const columns = useMemo(
    () =>
      getRecommendationColumns({
        onAdd: (rec) => setDrawerRec(rec),
        addingSkillId,
      }),
    [addingSkillId],
  )

  const handleAddSkill = async (proficiency: number | null) => {
    if (!drawerRec) return

    setAddingSkillId(drawerRec.skill_id)
    const toastId = toast.loading("Adding skill to your profile...")

    try {
      await addSkills({
        skills: [
          {
            skill_id: drawerRec.skill_id,
            proficiency_level: proficiency,
          },
        ],
      })
      toast.success(`"${drawerRec.skill_name}" added to your profile!`, {
        id: toastId,
      })
      setDrawerRec(null)
      invalidate()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to add skill."
      toast.error(message, { id: toastId })
    } finally {
      setAddingSkillId(null)
    }
  }

  // ── Loading State: Multi-phase indicator ────────────────────────────────
  if (isFetching) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 p-8">
        {/* Animated AI icon */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/10" />
          <div className="absolute inset-2 animate-pulse rounded-full bg-primary/5" />
          <div className="relative rounded-2xl bg-primary/10 p-4">
            <Magicpen
              size="32"
              variant="Bulk"
              color="currentColor"
              className="text-primary animate-pulse"
            />
          </div>
        </div>

        {/* Phase text with fade transition */}
        <div className="flex flex-col items-center gap-2 text-center">
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            Generating Recommendations
          </h3>
          <p
            className="text-muted-foreground max-w-sm text-sm transition-all duration-500"
            key={loadingMessage}
          >
            {loadingMessage}
          </p>
        </div>

        {/* Subtle progress dots */}
        <div className="flex items-center gap-1.5">
          {LOADING_PHASES.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= LOADING_PHASES.indexOf(loadingMessage)
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-muted-foreground/20"
              }`}
            />
          ))}
        </div>
      </div>
    )
  }

  // ── Error State ─────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10">
          <Warning2
            size="28"
            variant="Bulk"
            color="currentColor"
            className="text-destructive"
          />
        </div>
        <h3 className="text-foreground text-base font-semibold">
          Failed to generate recommendations
        </h3>
        <p className="text-muted-foreground max-w-sm text-center text-sm">
          The AI service encountered an error. Please try again.
        </p>
        <Button
          variant="outline"
          onClick={() => invalidate()}
          className="mt-2 gap-2"
        >
          <Refresh size="16" variant="Outline" color="currentColor" />
          Retry
        </Button>
      </div>
    )
  }

  // ── Insufficient Profile Data ───────────────────────────────────────────
  if (data && !data.profile_sufficient) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-secondary/60 shadow-sm">
          <InfoCircle
            size="32"
            variant="Bulk"
            color="currentColor"
            className="text-muted-foreground/60"
          />
        </div>
        <div className="text-center">
          <h3 className="text-foreground text-lg font-semibold tracking-tight">
            Your Profile Needs More Data
          </h3>
          <p className="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed">
            We need at least 2 completed sections (education, experience,
            certifications, trainings, or skills) to generate accurate AI
            recommendations. Complete your profile to unlock personalised
            insights.
          </p>
        </div>
      </div>
    )
  }

  // ── Recommendations DataTable ───────────────────────────────────────────
  // Adapt SkillRecommendation to have an `id` field for DataTable
  const tableData: RecommendationRow[] = filteredRecommendations.map((r) => ({
    ...r,
    id: r.skill_id,
  }))

  return (
    <div className="flex h-full flex-col">
      <DataTable
        columns={columns}
        data={tableData}
        total={filteredRecommendations.length}
        page={1}
        pages={1}
        onPageChange={() => {}}
        enableRowSelection={false}
        toolbarSlot={
          <>
            <SearchInput
              value={search}
              onSearchChange={setSearch}
              placeholder="Filter recommendations..."
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => invalidate()}
              className="gap-2"
            >
              <Refresh size="16" variant="Outline" color="currentColor" />
              Refresh
            </Button>
          </>
        }
        emptyState={
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-secondary/60 shadow-sm">
              <Magicpen
                size="32"
                variant="Bulk"
                color="currentColor"
                className="text-muted-foreground/60"
              />
            </div>
            <div className="text-center">
              <p className="text-foreground text-base font-semibold">
                {search
                  ? "No recommendations match your filter"
                  : "No new skill recommendations"}
              </p>
              <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                {search
                  ? "Try adjusting your search term."
                  : "You've already added all recommended skills, or try refreshing to generate new ones."}
              </p>
            </div>
          </div>
        }
      />

      {/* Proficiency Drawer — reused from existing skill components */}
      <ProficiencyDrawer
        open={drawerRec !== null}
        skillName={drawerRec?.skill_name}
        description="Set a proficiency level for this recommended skill before adding it to your profile."
        submitLabel="Add to Profile"
        currentProficiency={null}
        onClose={() => setDrawerRec(null)}
        isPending={addingSkillId !== null}
        optional={true}
        onSubmit={handleAddSkill}
      />
    </div>
  )
}
