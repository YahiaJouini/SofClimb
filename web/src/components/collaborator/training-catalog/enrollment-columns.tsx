import type { ColumnDef } from "@tanstack/react-table"
import {
  DocumentUpload,
  Trash,
  Link1,
  Teacher,
  Eye,
  RefreshCircle,
  Calendar,
} from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import type { MyEnrollment } from "@/types/collaborator/training-catalog"

const STATUS_DOT_COLORS: Record<string, string> = {
  ENROLLED: "bg-muted-foreground",
  PENDING_VERIFICATION: "bg-warning",
  APPROVED: "bg-success",
  REJECTED: "bg-destructive",
}

export function getEnrollmentColumns(
  onSubmit: (enrollment: MyEnrollment) => void,
  onCancel: (enrollment: MyEnrollment) => void,
  onResubmit: (enrollment: MyEnrollment) => void,
  onViewCertificate?: (url: string) => void,
): ColumnDef<MyEnrollment>[] {
  return [
    {
      id: "training",
      header: () => (
        <div className="flex items-center gap-1.5">
          <Teacher size="14" variant="Outline" color="currentColor" />
          <span>Training</span>
        </div>
      ),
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
                <Link1 size="12" variant="Outline" color="currentColor" />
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
                {s.skill_name}{" "}
                <span className="text-primary ml-0.5 font-semibold">
                  Lv.{s.proficiency_granted}
                </span>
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
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT_COLORS[status] ?? "bg-muted-foreground"}`}
            />
            <Badge
              variant={ENROLLMENT_STATUS_VARIANT[status]}
              className="text-xs"
            >
              {ENROLLMENT_STATUS_LABELS[status]}
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: "enrolled_at",
      header: () => (
        <div className="flex items-center gap-1.5">
          <Calendar size="14" variant="Outline" color="currentColor" />
          <span>Enrolled</span>
        </div>
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDate(row.original.enrolled_at)}
        </span>
      ),
    },
    {
      id: "certificate",
      header: "Certificate",
      cell: ({ row }) => {
        const url = row.original.proof_artifact_url
        if (!url)
          return <span className="text-muted-foreground text-xs">—</span>
        return (
          <Button
            variant="ghost"
            size="sm"
            className="text-primary h-8 gap-1.5 text-xs"
            onClick={() => onViewCertificate?.(url)}
          >
            <Eye size="14" variant="Outline" color="currentColor" />
            View
          </Button>
        )
      },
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
            {(status === "PENDING_VERIFICATION" || status === "REJECTED") && (
              <Button
                variant="ghost"
                size="sm"
                className="text-primary h-8 gap-1.5 text-xs"
                onClick={() => onResubmit(row.original)}
              >
                <RefreshCircle
                  size="14"
                  variant="Outline"
                  color="currentColor"
                />
                {status === "REJECTED" ? "Re-submit" : "Re-upload"}
              </Button>
            )}
          </div>
        )
      },
    },
  ]
}
