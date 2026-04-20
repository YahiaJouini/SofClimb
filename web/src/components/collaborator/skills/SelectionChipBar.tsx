import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

export function SelectionChipBar() {
  const selectedSkills = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const removeSkill = useCollaboratorSkillsStore((s) => s.removeSkill)

  const items = Object.values(selectedSkills)
  if (items.length === 0) return null

  return (
    <div className="flex items-center gap-3 w-full justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-1.5 flex-1">
        <span className="text-sm font-medium text-muted-foreground mr-2">{items.length} Selected:</span>
        {items.map((skill) => (
          <Badge
            key={skill.id}
            variant="outline"
            className="shrink-0 gap-1 pr-1 bg-background"
          >
            <span className="max-w-24 truncate">{skill.name}</span>
            <button
              type="button"
              onClick={() => removeSkill(skill.id)}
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
