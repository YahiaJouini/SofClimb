import type { ColumnDef } from "@tanstack/react-table"
import { TickCircle, CloseCircle, DocumentDownload } from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

export function getVerificationColumns(
  onApprove: (enrollment: EnrollmentOut) => void,
  onReject: (enrollment: EnrollmentOut) => void,
): ColumnDef<EnrollmentOut>[] {
  return [
    {
      id: "collaborator",
      header: "Collaborator",
      cell: ({ row }) => {
        const c = row.original.collaborator
        const name = [c.first_name, c.last_name].filter(Boolean).join(" ")
        return (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
              {(c.first_name?.[0] ?? "").toUpperCase()}
              {(c.last_name?.[0] ?? "").toUpperCase()}
            </div>
            <span className="text-foreground text-sm font-medium">
              {name || "Unknown"}
            </span>
          </div>
        )
      },
    },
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
            <Badge variant="outline" className="w-fit text-xs">
              {TRAINING_TYPE_LABELS[t.training_type]}
            </Badge>
          </div>
        )
      },
    },
    {
      id: "skills_granted",
      header: "Skills to Grant",
      cell: ({ row }) => {
        const skills = row.original.skills_granted
        if (!skills.length) return <span className="text-muted-foreground text-xs">—</span>
        return (
          <div className="flex flex-wrap gap-1">
            {skills.map((s) => (
              <Badge key={s.skill_id} variant="secondary" className="text-xs">
                {s.skill_name} → Lv.{s.proficiency_granted}
              </Badge>
            ))}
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
      id: "certificate",
      header: "Certificate",
      cell: ({ row }) => {
        const url = row.original.proof_artifact_url
        if (!url) return <span className="text-muted-foreground text-xs">—</span>
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
          >
            <DocumentDownload size="14" variant="Outline" color="currentColor" />
            View PDF
          </a>
        )
      },
    },
    {
      accessorKey: "completed_at",
      header: "Submitted",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.completed_at
            ? formatDate(row.original.completed_at)
            : "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        if (row.original.status !== "PENDING_VERIFICATION") return null
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="text-success h-8 gap-1.5 text-xs"
              onClick={() => onApprove(row.original)}
            >
              <TickCircle size="14" variant="Bold" color="currentColor" />
              Approve
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive h-8 gap-1.5 text-xs"
              onClick={() => onReject(row.original)}
            >
              <CloseCircle size="14" variant="Bold" color="currentColor" />
              Reject
            </Button>
          </div>
        )
      },
    },
  ]
}
