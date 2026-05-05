import type { ColumnDef } from "@tanstack/react-table"
import {
  TickCircle,
  CloseCircle,
  Eye,
  Teacher,
  Calendar,
  UserOctagon,
} from "iconsax-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_STATUS_VARIANT,
  TRAINING_TYPE_LABELS,
} from "@/config/constants"
import { formatDate } from "@/lib/helpers"
import type { EnrollmentOut } from "@/types/hr/training-catalog"

const STATUS_DOT_COLORS: Record<string, string> = {
  ENROLLED: "bg-muted-foreground",
  PENDING_VERIFICATION: "bg-warning",
  APPROVED: "bg-success",
  REJECTED: "bg-destructive",
}

export function getVerificationColumns(
  onApprove: (enrollment: EnrollmentOut) => void,
  onReject: (enrollment: EnrollmentOut) => void,
  onViewCertificate?: (url: string) => void,
): ColumnDef<EnrollmentOut>[] {
  return [
    {
      id: "collaborator",
      header: () => (
        <div className="flex items-center gap-1.5">
          <UserOctagon size="14" variant="Outline" color="currentColor" />
          <span>Collaborator</span>
        </div>
      ),
      cell: ({ row }) => {
        const c = row.original.collaborator
        const name = [c.first_name, c.last_name].filter(Boolean).join(" ")
        const initials = `${(c.first_name?.[0] ?? "").toUpperCase()}${(c.last_name?.[0] ?? "").toUpperCase()}`
        return (
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
              {initials}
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
        if (!skills.length)
          return (
            <span className="text-muted-foreground text-xs">—</span>
          )
        return (
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 3).map((s) => (
              <Badge key={s.skill_id} variant="secondary" className="text-xs">
                {s.skill_name}{" "}
                <span className="text-primary ml-0.5 font-semibold">
                  Lv.{s.proficiency_granted}
                </span>
              </Badge>
            ))}
            {skills.length > 3 && (
              <Badge variant="secondary" className="text-xs">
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
      accessorKey: "completed_at",
      header: () => (
        <div className="flex items-center gap-1.5">
          <Calendar size="14" variant="Outline" color="currentColor" />
          <span>Submitted</span>
        </div>
      ),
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
        const status = row.original.status
        if (status === "PENDING_VERIFICATION") {
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="text-success h-8 gap-1.5 text-xs font-medium"
                onClick={() => onApprove(row.original)}
              >
                <TickCircle size="14" variant="Bold" color="currentColor" />
                Approve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive h-8 gap-1.5 text-xs font-medium"
                onClick={() => onReject(row.original)}
              >
                <CloseCircle size="14" variant="Bold" color="currentColor" />
                Reject
              </Button>
            </div>
          )
        }
        if (status === "APPROVED") {
          return (
            <div className="flex items-center justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive h-8 gap-1.5 text-xs font-medium"
                onClick={() => onReject(row.original)}
              >
                <CloseCircle size="14" variant="Bold" color="currentColor" />
                Revoke
              </Button>
            </div>
          )
        }
        return null
      },
    },
  ]
}
