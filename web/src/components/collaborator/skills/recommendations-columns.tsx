import type { ColumnDef } from "@tanstack/react-table"
import { Add } from "iconsax-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { TableCell } from "@/components/global/TableCell"
import type { SkillRecommendation } from "@/types/collaborator/recommendation"
import { useCollaboratorSkillsStore } from "@/store/useCollaboratorSkillsStore"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * Row type for the DataTable — extends SkillRecommendation with the
 * required `id` field that DataTable needs for row identity.
 */
export type RecommendationRow = SkillRecommendation & { id: number }

type ColumnFactoryOptions = {
  onAdd: (recommendation: RecommendationRow) => void
  addingSkillId: number | null
}

const CheckboxCell = ({ row }: { row: any }) => {
  const rec = row.original as RecommendationRow
  const isSelected = useCollaboratorSkillsStore(
    (s) => !!s.selectedSkills[rec.skill_id],
  )
  const toggleSkill = useCollaboratorSkillsStore((s) => s.toggleSkill)

  return (
    <div className="flex items-center px-1">
      <Checkbox
        checked={isSelected}
        onCheckedChange={() => toggleSkill(rec.skill_id, rec.skill_name)}
        aria-label="Select row"
      />
    </div>
  )
}

const CheckboxHeader = ({ table }: { table: any }) => {
  const selectedSkillsObj = useCollaboratorSkillsStore((s) => s.selectedSkills)
  const setMultipleSkills = useCollaboratorSkillsStore((s) => s.setMultipleSkills)
  
  const currentRows = table.getRowModel().rows as { original: RecommendationRow }[]
  const isAllSelected = currentRows.length > 0 && currentRows.every((row) => !!selectedSkillsObj[row.original.skill_id])
  const isSomeSelected = currentRows.some((row) => !!selectedSkillsObj[row.original.skill_id])
  
  const handleToggleAll = (checked: boolean) => {
    const skillsToToggle = currentRows.map((row) => ({ id: row.original.skill_id, name: row.original.skill_name }))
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

export const getRecommendationColumns = ({
  onAdd,
  addingSkillId,
}: ColumnFactoryOptions): ColumnDef<RecommendationRow>[] => [
  {
    id: "select",
    header: ({ table }) => <CheckboxHeader table={table} />,
    cell: ({ row }) => <CheckboxCell row={row} />,
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "skill_name",
    header: "Skill Name",
    cell: ({ row }) => (
      <TableCell className="text-foreground font-semibold">
        {row.original.skill_name}
      </TableCell>
    ),
  },
  {
    accessorKey: "category_name",
    header: "Category",
    cell: ({ row }) => (
      <TableCell className="text-muted-foreground">
        {row.original.category_name}
      </TableCell>
    ),
  },
  {
    accessorKey: "reason",
    header: "AI Reasoning",
    cell: ({ row }) => (
      <TableCell truncate={false}>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="max-w-[250px] truncate text-muted-foreground text-sm leading-snug italic">
                {row.original.reason}
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm">
              <p className="text-sm italic">{row.original.reason}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </TableCell>
    ),
  },
  {
    id: "actions",
    header: () => <div className="text-right">Action</div>,
    cell: ({ row }) => {
      const rec = row.original
      const isAdding = addingSkillId === rec.skill_id

      return (
        <div className="flex items-center justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onAdd(rec)
            }}
            disabled={isAdding}
            className="gap-1.5 text-xs"
          >
            <Add size="14" variant="Outline" color="currentColor" />
            {isAdding ? "Adding..." : "Add"}
          </Button>
        </div>
      )
    },
  },
]
