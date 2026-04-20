import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { useSkillDictionaryStore } from "@/store/useSkillDictionaryStore"

type Props = {
  selectedIds: number[]
  onRemove: (id: number) => void
}

export function SelectionChipBar({
  selectedIds,
  onRemove,
}: Props) {
  const dict = useSkillDictionaryStore((s) => s.dict)

  if (selectedIds.length === 0) return null

  return (
    <div className="flex items-center gap-3 w-full justify-between">
      {/* Chip list */}
      <div className="flex min-w-0 flex-wrap items-center gap-1.5 flex-1">
        <span className="text-sm font-medium text-muted-foreground mr-2">{selectedIds.length} Selected:</span>
        {selectedIds.map((id) => (
          <Badge
            key={id}
            variant="outline"
            className="shrink-0 gap-1 pr-1 bg-background"
          >
            <span className="max-w-24 truncate">{dict[id] || `Skill #${id}`}</span>
            <button
              type="button"
              onClick={() => onRemove(id)}
              className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-muted"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  )
}
