import type { ColumnDef } from "@tanstack/react-table"
import { Setting2, Trash } from "iconsax-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { TableCell } from "@/components/global/TableCell"
import { PROFICIENCY_LEVELS } from "@/config/constants"
import type { CollaboratorSkill } from "@/types/collaborator/collaborator-skill"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"

const getProficiencyColor = (level: number) => {
  switch (level) {
    case 1:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400"
    case 2:
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400"
    case 3:
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    case 4:
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400"
    case 5:
      return "bg-purple-500/10 text-purple-600 dark:text-purple-400"
    default:
      return "bg-primary/10 text-primary"
  }
}

const CheckboxCell = ({ row }: { row: any }) => {
  const skill = row.original as CollaboratorSkill
  const isSelected = useCollaboratorSkillsStore(
    (s) => !!s.selectedSkills[skill.id],
  )
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)

  return (
    <div className="flex items-center px-1">
      <Checkbox
        checked={isSelected}
        onCheckedChange={() => toggleSkill(skill.id, skill.name)}
        aria-label="Select row"
      />
    </div>
  )
}

const CheckboxHeader = ({ table }: { table: any }) => {
  const selectedSkillsObj = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const setMultipleSkills = useCollaboratorSkillsStore((s) => s.setMultipleSkills)
  
  const currentRows = table.getRowModel().rows as { original: CollaboratorSkill }[]
  const isAllSelected = currentRows.length > 0 && currentRows.every((row) => !!selectedSkillsObj[row.original.id])
  const isSomeSelected = currentRows.some((row) => !!selectedSkillsObj[row.original.id])
  
  const handleToggleAll = (checked: boolean) => {
    const skillsToToggle = currentRows.map((row) => ({ id: row.original.id, name: row.original.name }))
    setMultipleSkills(skillsToToggle, checked)
  }

  return (
    <div className="flex items-center px-1">
      <Checkbox
        checked={isAllSelected ? true : isSomeSelected ? "indeterminate" : false}
        onCheckedChange={(v) => handleToggleAll(!!v)}
        aria-label="Select all"
      />
    </div>
  )
}

export const getMySkillsColumns = (
  onEdit: (skill: CollaboratorSkill) => void,
  onDelete: (id: CollaboratorSkill["id"]) => void,
): ColumnDef<CollaboratorSkill>[] => [
  {
    id: "select",
    header: ({ table }) => <CheckboxHeader table={table} />,
    cell: ({ row }) => <CheckboxCell row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Skill Name",
    cell: ({ row }) => (
      <TableCell className="text-foreground font-semibold">
        {row.original.name}
      </TableCell>
    ),
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => (
      <TableCell className="text-muted-foreground">
        {row.original.category.name}
      </TableCell>
    ),
  },
  {
    accessorKey: "proficiency_level",
    header: "Proficiency",
    cell: ({ row }) => {
      const level = row.original.proficiency_level
      const label = PROFICIENCY_LEVELS[level] ?? `Lv.${level}`
      const colorClass = getProficiencyColor(level)
      return (
        <TableCell>
          <span className={`${colorClass} inline-flex items-center rounded-full px-3 py-1 text-xs font-medium tracking-wide`}>
            {label}
          </span>
        </TableCell>
      )
    },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const skill = row.original
      return (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onEdit(skill)
            }}
            className="text-muted-foreground hover:bg-muted hover:text-foreground h-8 w-8 rounded-md transition-colors"
            title="Edit Proficiency"
          >
            <span className="sr-only">Edit Proficiency</span>
            <Setting2 size="18" variant="Outline" color="currentColor" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(skill.id)
            }}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 w-8 rounded-md transition-colors"
            title="Remove Skill"
          >
            <span className="sr-only">Remove Skill</span>
            <Trash size="18" variant="Outline" color="currentColor" />
          </Button>
        </div>
      )
    },
  },
]
