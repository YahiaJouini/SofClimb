import { useState, useEffect } from "react"
import { toast } from "react-hot-toast"
import {
  TickCircle,
  Clock,
  Magicpen,
  InfoCircle,
  Warning2,
  FolderOpen,
  Refresh,
  Profile2User,
  Cpu,
  Eye,
} from "iconsax-react"
import { BaseDialog } from "@/components/global/BaseDialog"
import { DialogFormActions } from "@/components/global/DialogFormActions"
import { SearchInput } from "@/components/global/SearchInput"
import { UserAvatar } from "@/components/global/UserAvatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  useRoleCandidates,
  useAiStaffingRecommendations,
} from "@/hooks/query/talent-manager/useRoleCandidates"
import type { ProjectRole } from "@/types/project"
import type {
  RoleCandidate,
  AIStaffingCandidate,
} from "@/types/talent-manager/staffing"

type DirectAssignDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: ProjectRole
  onAssign: (collaboratorId: string) => Promise<unknown>
}

function matchBadgeClass(pct: number): string {
  if (pct >= 75)
    return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
  if (pct >= 40)
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
  return "bg-muted text-muted-foreground"
}

type CandidateRowProps = {
  candidate: RoleCandidate
  isSelected: boolean
  onClick: () => void
  matchInfo?: { pct: number; matched: number; required: number }
  justification?: string
}

function CandidateRow({
  candidate,
  isSelected,
  onClick,
  matchInfo,
  justification,
}: CandidateRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-border/80 hover:bg-muted/40",
      )}
    >
      <div className="mt-0.5 h-9 w-9 shrink-0 overflow-hidden rounded-full">
        <UserAvatar
          imageUrl={candidate.image_url}
          firstName={candidate.first_name}
          lastName={candidate.last_name}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="text-foreground text-sm font-semibold">
            {candidate.first_name} {candidate.last_name}
          </span>
          {isSelected && (
            <TickCircle
              color="currentColor"
              className="text-primary h-3.5 w-3.5 shrink-0"
            />
          )}
        </div>

        <p className="text-muted-foreground mb-1.5 truncate text-xs">
          {candidate.current_position_title ?? candidate.email}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <Clock color="currentColor" className="h-3 w-3" />
            <span className="font-medium text-green-700 dark:text-green-400">
              {candidate.available_hours}h
            </span>{" "}
            available
          </span>

          {matchInfo !== undefined && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-semibold",
                matchBadgeClass(matchInfo.pct),
              )}
            >
              {matchInfo.pct}% match ({matchInfo.matched}/{matchInfo.required}{" "}
              skills)
            </span>
          )}
        </div>

        {justification && (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs italic">
                {justification}
              </p>
            </TooltipTrigger>
            <TooltipContent side="top" align="start" className="max-w-sm">
              <p>{justification}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={`/talent-manager/profiles/${candidate.id}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-muted-foreground hover:text-foreground hover:bg-muted mt-0.5 shrink-0 rounded p-1 transition-colors"
          >
            <Eye size="14" variant="Outline" color="currentColor" />
          </a>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p>View Profile</p>
        </TooltipContent>
      </Tooltip>
    </button>
  )
}

const CANDIDATE_PAGE_SIZE = 50

export function DirectAssignDialog({
  open,
  onOpenChange,
  role,
  onAssign,
}: DirectAssignDialogProps) {
  const FORM_ID = "direct-assign-form"

  const [selected, setSelected] = useState<RoleCandidate | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState<string | null>(null)

  const {
    data: candidatesData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useRoleCandidates(
    role.id,
    { q: searchQuery ?? undefined, size: CANDIDATE_PAGE_SIZE },
    open,
  )
  const candidates = candidatesData?.items ?? []

  const {
    data: aiData,
    isFetching: aiFetching,
    refetch: aiRefetch,
  } = useAiStaffingRecommendations(role.id)

  useEffect(() => {
    if (!open) {
      setSelected(null)
      setSearchQuery(null)
    }
  }, [open])

  const handleSubmit = async () => {
    if (!selected || loading) return
    setLoading(true)
    try {
      await toast.promise(onAssign(selected.id), {
        loading: "Assigning collaborator...",
        success: "Collaborator assigned successfully!",
        error: (err: unknown) =>
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ?? "Failed to assign collaborator.",
      })
      onOpenChange(false)
    } catch (err) {
      console.error("Assignment failed:", err)
    } finally {
      setLoading(false)
    }
  }

  const aiCandidates = aiData?.candidates ?? []

  return (
    <BaseDialog
      open={open}
      onOpenChange={loading ? () => null : onOpenChange}
      title="Direct Assignment"
      description={`Assign a collaborator to "${role.title}". Only capacity-eligible candidates are shown.`}
      footer={
        <DialogFormActions
          formId={FORM_ID}
          loading={loading}
          disabled={!selected || loading}
          submitText="Assign"
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <form
        id={FORM_ID}
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit()
        }}
        className="flex flex-col gap-4"
      >
        {selected && (
          <div className="border-primary/30 bg-primary/5 flex items-center gap-3 rounded-lg border px-3 py-2">
            <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full">
              <UserAvatar
                imageUrl={selected.image_url}
                firstName={selected.first_name}
                lastName={selected.last_name}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-sm font-semibold">
                {selected.first_name} {selected.last_name}
              </p>
              <p className="text-muted-foreground text-xs">
                {selected.current_position_title ?? selected.email}
              </p>
            </div>
            <TickCircle
              color="currentColor"
              className="text-primary h-4 w-4 shrink-0"
            />
          </div>
        )}

        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="manual" className="flex-1 gap-2">
              <Profile2User color="currentColor" className="h-3.5 w-3.5" />
              Manual Select
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex-1 gap-2">
              <Cpu color="currentColor" className="h-3.5 w-3.5" />
              AI Recommend
            </TabsTrigger>
          </TabsList>

          {/* ── Tab 1: Manual Select ─────────────────────────────── */}
          <TabsContent value="manual" className="mt-3 space-y-3">
            <SearchInput
              value={searchQuery}
              onSearchChange={setSearchQuery}
              placeholder="Search by name or email…"
            />

            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className="h-16 w-full rounded-lg"
                    style={{ animationDelay: `${i * 100}ms` }}
                  />
                ))}
              </div>
            ) : isError ? (
              <div className="border-destructive/30 flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center">
                <div className="bg-destructive/10 flex h-10 w-10 items-center justify-center rounded-full">
                  <Warning2
                    color="currentColor"
                    className="text-destructive h-5 w-5"
                  />
                </div>
                <div>
                  <p className="text-destructive text-sm font-semibold">
                    Failed to load candidates
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {(error as { message?: string })?.message ??
                      "An unexpected error occurred. Please try again."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => window.location.reload()}
                >
                  <Refresh color="currentColor" className="h-3.5 w-3.5" />
                  Retry
                </Button>
              </div>
            ) : candidates.length === 0 ? (
              <div className="border-border flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center">
                <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full">
                  <FolderOpen
                    color="currentColor"
                    className="text-muted-foreground h-5 w-5"
                  />
                </div>
                <div>
                  <p className="text-foreground text-sm font-semibold">
                    {searchQuery
                      ? "No candidates match your search."
                      : "No eligible candidates for this role."}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {searchQuery
                      ? "Try adjusting your search terms."
                      : "All collaborators are either already assigned or lack sufficient capacity."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative max-h-72 space-y-2 overflow-y-auto pr-1">
                {isFetching && (
                  <div className="bg-background/80 pointer-events-none absolute inset-0 z-10 flex items-start justify-center rounded-lg pt-3">
                    <Refresh
                      color="currentColor"
                      className="text-primary h-4 w-4 animate-spin"
                    />
                  </div>
                )}
                {candidates.map((c) => (
                  <CandidateRow
                    key={c.id}
                    candidate={c}
                    isSelected={selected?.id === c.id}
                    onClick={() => setSelected(c)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── Tab 2: AI Recommend ──────────────────────────────── */}
          <TabsContent value="ai" className="mt-3 space-y-3">
            {!aiFetching && !aiData ? (
              <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 py-8 text-center">
                <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
                  <Magicpen
                    color="currentColor"
                    className="text-primary h-6 w-6"
                  />
                </div>
                <div>
                  <p className="text-foreground text-sm font-semibold">
                    AI Staffing Analysis
                  </p>
                  <p className="text-muted-foreground mt-1 max-w-xs text-xs leading-relaxed">
                    Ranks candidates by skill match and generates a semantic
                    justification for the top{" "}
                    {role.skills.length > 0 ? 5 : "candidates"}.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => aiRefetch()}
                >
                  <Magicpen color="currentColor" className="h-3.5 w-3.5" />
                  Run AI Analysis
                </Button>
              </div>
            ) : aiFetching ? (
              <div className="space-y-3">
                <div className="text-muted-foreground flex items-center justify-center gap-2.5 py-4 text-sm">
                  <div className="relative flex h-5 w-5 items-center justify-center">
                    <Magicpen
                      color="currentColor"
                      className="h-5 w-5 animate-pulse"
                    />
                    <span className="bg-primary absolute -top-0.5 -right-0.5 h-2 w-2 animate-ping rounded-full opacity-75" />
                  </div>
                  <span className="font-medium">Analyzing candidates…</span>
                </div>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-lg border p-3"
                    style={{ animationDelay: `${i * 150}ms` }}
                  >
                    <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3 rounded" />
                      <Skeleton className="h-3 w-1/2 rounded" />
                      <Skeleton className="h-3 w-1/4 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : aiCandidates.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center">
                <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-full">
                  <InfoCircle
                    color="currentColor"
                    className="text-muted-foreground h-5 w-5"
                  />
                </div>
                <div>
                  <p className="text-foreground text-sm font-semibold">
                    No candidates to recommend.
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    There are no eligible candidates with a skill profile for
                    this role.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground text-xs">
                    Top {aiCandidates.length} candidates ranked by skill match
                  </p>
                  <Button type="button" onClick={() => aiRefetch()}>
                    <Refresh color="currentColor" className="h-4 w-4" />
                    Re-run
                  </Button>
                </div>
                <div className="relative max-h-80 space-y-2 overflow-y-auto pr-1">
                  {aiFetching && (
                    <div className="bg-background/80 pointer-events-none absolute inset-0 z-10 flex items-start justify-center rounded-lg pt-3">
                      <Refresh
                        color="currentColor"
                        className="text-primary h-4 w-4 animate-spin"
                      />
                    </div>
                  )}
                  {aiCandidates.map((c: AIStaffingCandidate) => (
                    <CandidateRow
                      key={c.id}
                      candidate={c}
                      isSelected={selected?.id === c.id}
                      onClick={() => setSelected(c)}
                      matchInfo={{
                        pct: c.match_percentage,
                        matched: c.matched_skill_count,
                        required: c.required_skill_count,
                      }}
                      justification={c.ai_justification || undefined}
                    />
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </form>
    </BaseDialog>
  )
}
