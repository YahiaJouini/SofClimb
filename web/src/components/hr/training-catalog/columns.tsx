import type { ColumnDef } from "@tanstack/react-table"
import { Edit2, Trash } from "iconsax-react"
import { ExportSquare } from "iconsax-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  TRAINING_TYPE_LABELS
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import type { TrainingCatalogItem } from "@/types/hr/training-catalog"

export function getTrainingCatalogColumns(
  onEdit: (item: TrainingCatalogItem) => void,
  onDelete: (id: TrainingCatalogItem["id"]) => void,
): ColumnDef<TrainingCatalogItem>[] {
  return [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-foreground font-medium">
              {item.title}
            </span>
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
              >
                <ExportSquare size="12" variant="Outline" color="currentColor" />
                Open link
              </a>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "training_type",
      header: "Type",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.training_type === "INTERNAL" ? "default" : "secondary"
          }
          className="text-xs"
        >
          {TRAINING_TYPE_LABELS[row.original.training_type]}
        </Badge>
      ),
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.category?.name ?? "—"}
        </span>
      ),
    },
    {
      id: "skills",
      header: "Skills Granted",
      cell: ({ row }) => {
        const skills = row.original.skills
        if (!skills.length)
          return (
            <span className="text-muted-foreground text-xs">No skills</span>
          )
        return (
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 3).map((s) => (
              <Badge key={s.skill_id} variant="outline" className="text-xs">
                {s.skill_name}{" "}
                <span className="text-muted-foreground ml-0.5">
                  Lv.{s.proficiency_granted}
                </span>
              </Badge>
            ))}
            {skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{skills.length - 3} more
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "is_published",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={row.original.is_published ? "default" : "outline"}
          className="text-xs"
        >
          {row.original.is_published ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      accessorKey: "enrollment_count",
      header: "Enrolled",
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums text-sm">
          {row.original.enrollment_count}
        </span>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.created_at)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onEdit(row.original)}
          >
            <Edit2 size="16" variant="Outline" color="currentColor" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive h-8 w-8"
            onClick={() => onDelete(row.original.id)}
          >
            <Trash size="16" variant="Outline" color="currentColor" />
          </Button>
        </div>
      ),
    },
  ]
}
