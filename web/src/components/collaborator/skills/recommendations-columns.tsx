import type { ColumnDef } from "@tanstack/react-table"
import { Add } from "iconsax-react"

import { Button } from "@/components/ui/button"
import { TableCell } from "@/components/global/TableCell"
import type { SkillRecommendation } from "@/types/collaborator/recommendation"

/**
 * Row type for the DataTable — extends SkillRecommendation with the
 * required `id` field that DataTable needs for row identity.
 */
export type RecommendationRow = SkillRecommendation & { id: number }

type ColumnFactoryOptions = {
  onAdd: (recommendation: RecommendationRow) => void
  addingSkillId: number | null
}

export const getRecommendationColumns = ({
  onAdd,
  addingSkillId,
}: ColumnFactoryOptions): ColumnDef<RecommendationRow>[] => [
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
        <span className="text-muted-foreground text-sm leading-snug italic">
          {row.original.reason}
        </span>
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
