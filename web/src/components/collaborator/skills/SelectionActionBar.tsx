import { X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

import { useSkillSelectionStore } from "@/store/useSkillSelectionStore"
import { useAddSkills } from "@/hooks/query/collaborator/useCollaboratorSkills"

export function SelectionActionBar() {
  const entries = useSkillSelectionStore((s) => s.entries())
  const ids = useSkillSelectionStore((s) => s.ids())
  const remove = useSkillSelectionStore((s) => s.remove)
  const clear = useSkillSelectionStore((s) => s.clear)

  const { mutateAsync, isPending } = useAddSkills()

  const handleSubmit = async () => {
    if (ids.length === 0) return

    const toastId = toast.loading("Adding skills...")
    try {
      await mutateAsync({ skill_ids: ids })
      toast.success(`${ids.length} skill(s) added to your profile!`, {
        id: toastId,
      })
      clear()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to add skills."
      toast.error(message, { id: toastId })
    }
  }

  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur-sm">
      {/* Chip list */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
        {entries.map((entry) => (
          <Badge
            key={entry.id}
            variant="outline"
            className="shrink-0 gap-1 pr-1"
          >
            <span className="max-w-24 truncate">{entry.name}</span>
            <button
              type="button"
              onClick={() => remove(entry.id)}
              className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-muted"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>

      {/* Submit button */}
      <Button
        size="sm"
        onClick={handleSubmit}
        disabled={isPending || ids.length === 0}
        className="shrink-0 shadow-sm"
      >
        {isPending ? "Adding..." : `Add Selected (${ids.length})`}
      </Button>
    </div>
  )
}
