import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  Calendar2,
  CloseCircle,
  Clock,
  DocumentText,
  TickCircle,
  Trash,
} from "iconsax-react"

import { TableCell } from "@/components/global/TableCell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { SkillRequest, SkillRequestStatus } from "@/types/collaborator/skill-request"

const STATUS_VARIANT: Record<
  SkillRequestStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
}

function StatusBadge({ status }: { status: SkillRequestStatus }) {
  const icon =
    status === "APPROVED" ? (
      <TickCircle size={14} variant="Bold" color="currentColor" className="shrink-0" />
    ) : status === "REJECTED" ? (
      <CloseCircle size={14} variant="Bold" color="currentColor" className="shrink-0" />
    ) : (
      <Clock size={14} variant="Bold" color="currentColor" className="shrink-0" />
    )
  return (
    <Badge variant={STATUS_VARIANT[status]} className="gap-1.5 pr-2.5 font-medium">
      {icon}
      {status}
    </Badge>
  )
}

export function getRequestedSkillsColumns(
  onCancel: (id: number) => void,
  isCanceling: boolean,
): ColumnDef<SkillRequest>[] {
  return [
    {
      accessorKey: "skill_name",
      header: "Skill name",
      cell: ({ row }) => (
        <TableCell truncate={false} className="text-foreground max-w-[min(24rem,40vw)] font-semibold">
          <span className="inline-flex items-start gap-2">
            <DocumentText
              size={18}
              variant="Bold"
              color="currentColor"
              className="text-primary mt-0.5 shrink-0"
            />
            <span className="leading-snug">{row.original.skill_name}</span>
          </span>
        </TableCell>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <TableCell>
          <StatusBadge status={row.original.status} />
        </TableCell>
      ),
    },
    {
      id: "rejection_reason",
      header: "HR note",
      cell: ({ row }) => {
        const reason = row.original.rejection_reason?.trim()
        if (row.original.status !== "REJECTED") {
          return (
            <TableCell className="text-muted-foreground">—</TableCell>
          )
        }
        return (
          <TableCell
            truncate={false}
            className="text-muted-foreground max-w-xs text-sm leading-relaxed"
          >
            {reason ? reason : "No reason was provided."}
          </TableCell>
        )
      },
    },
    {
      accessorKey: "created_at",
      header: "Requested",
      cell: ({ row }) => (
        <TableCell className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Calendar2 size={14} variant="Linear" color="currentColor" />
          {format(new Date(row.original.created_at), "MMM d, yyyy")}
        </TableCell>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const req = row.original
        if (req.status !== "PENDING") {
          return (
            <TableCell align="right">
              <span className="sr-only">No actions</span>
            </TableCell>
          )
        }
        return (
          <TableCell className="text-right">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
              disabled={isCanceling}
              onClick={(e) => {
                e.stopPropagation()
                onCancel(req.id)
              }}
              aria-label="Remove pending request"
            >
              <Trash size={18} variant="Outline" color="currentColor" />
            </Button>
          </TableCell>
        )
      },
    },
  ]
}
