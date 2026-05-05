import type { ColumnDef } from "@tanstack/react-table"
import { DocumentUpload, Trash, Link } from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

export function getEnrollmentColumns(
  onSubmit: (enrollment: MyEnrollment) => void,
  onCancel: (enrollment: MyEnrollment) => void,
): ColumnDef<MyEnrollment>[] {
  return [
    {
      id: "training",
      header: "Training",
      cell: ({ row }) => {
        const t = row.original.training
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-foreground text-sm font-medium">
              {t.title}
            </span>
            {t.url && (
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
              >
                <Link size="12" variant="Outline" color="currentColor" />
                Open link
              </a>
            )}
          </div>
        )
      },
    },
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.training.training_type === "INTERNAL"
              ? "default"
              : "secondary"
          }
          className="text-xs"
        >
          {TRAINING_TYPE_LABELS[row.original.training.training_type]}
        </Badge>
      ),
    },
    {
      id: "skills",
      header: "Skills",
      cell: ({ row }) => {
        const skills = row.original.training.skills
        if (!skills.length)
          return (
            <span className="text-muted-foreground text-xs">No skills</span>
          )
        return (
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 3).map((s) => (
              <Badge key={s.skill_id} variant="outline" className="text-xs">
                {s.skill_name} Lv.{s.proficiency_granted}
              </Badge>
            ))}
            {skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{skills.length - 3}
              </Badge>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant={ENROLLMENT_STATUS_VARIANT[row.original.status]}
          className="text-xs"
        >
          {ENROLLMENT_STATUS_LABELS[row.original.status]}
        </Badge>
      ),
    },
    {
      accessorKey: "enrolled_at",
      header: "Enrolled",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.enrolled_at)}
        </span>
      ),
    },
    {
      id: "rejection",
      header: "",
      cell: ({ row }) => {
        if (row.original.status !== "REJECTED") return null
        return (
          <span className="text-destructive text-xs italic">
            {row.original.rejection_reason}
          </span>
        )
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <div className="flex items-center justify-end gap-1">
            {status === "ENROLLED" && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary h-8 gap-1.5 text-xs"
                  onClick={() => onSubmit(row.original)}
                >
                  <DocumentUpload
                    size="14"
                    variant="Outline"
                    color="currentColor"
                  />
                  Submit Certificate
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive h-8 w-8"
                  onClick={() => onCancel(row.original)}
                >
                  <Trash size="14" variant="Outline" color="currentColor" />
                </Button>
              </>
            )}
          </div>
        )
      },
    },
  ]
}
