import type { ColumnDef, Row } from "@tanstack/react-table"
import {
  Calendar,
  Clock,
  CloseCircle,
  Flash,
  MessageText,
  People,
  TickCircle,
  Danger,
} from "iconsax-react"
import { format } from "date-fns"

import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TableCell } from "@/components/global/TableCell"
import { UserAvatar } from "@/components/global/UserAvatar"
import { cn } from "@/lib/utils"
import type { TMSkillRequestRow } from "@/types/talent-manager/skill-request"

function StatusBadge({ row }: { row: Row<TMSkillRequestRow> }) {
  const status = row.original.status
  const reason = row.original.rejection_reason

  if (status === "PENDING") {
    return (
      <Badge
        variant="outline"
        className="border-warning/40 text-warning gap-1.5 pr-2.5"
      >
        <Clock size={14} variant="Bold" color="currentColor" />
        Pending
      </Badge>
    )
  }

  if (status === "APPROVED") {
    return (
      <Badge
        variant="outline"
        className="border-success/40 text-success gap-1.5 pr-2.5"
      >
        <TickCircle size={14} variant="Bold" color="currentColor" />
        Approved
      </Badge>
    )
  }

  return (
    <div className="flex max-w-[14rem] min-w-0 flex-col items-start gap-1">
      <Badge variant="destructive" className="gap-1.5 pr-2.5">
        <CloseCircle size={14} variant="Bold" color="currentColor" />
        Rejected
      </Badge>
      {reason != null && reason.trim().length > 0 ? (
        <span className="text-muted-foreground flex items-start gap-1 text-xs leading-snug">
          <MessageText
            size={12}
            variant="Linear"
            color="currentColor"
            className="mt-0.5 shrink-0"
          />
          <span className="line-clamp-2">{reason.trim()}</span>
        </span>
      ) : null}
    </div>
  )
}

export function getSkillRequestColumns(
  onApprove: (row: TMSkillRequestRow) => void,
  onDecline: (row: TMSkillRequestRow) => void,
): ColumnDef<TMSkillRequestRow>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex items-center px-1">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            onCheckedChange={(v) => {
              const checked = !!v
              if (checked) {
                table.getRowModel().rows.forEach((r) => {
                  if (r.original.status === "PENDING") {
                    r.toggleSelected(true)
                  }
                })
              } else {
                table.resetRowSelection()
              }
            }}
            aria-label="Select all pending"
          />
        </div>
      ),
      cell: ({ row }) => {
        const pending = row.original.status === "PENDING"
        return (
          <div className="flex items-center px-1">
            <Checkbox
              checked={row.getIsSelected()}
              disabled={!pending}
              onCheckedChange={(v) => pending && row.toggleSelected(!!v)}
              aria-label="Select row"
            />
          </div>
        )
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "skill_name",
      header: () => (
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
          <Flash size={14} variant="Bold" color="currentColor" />
          Skill name
        </span>
      ),
      cell: ({ row }) => (
        <TableCell className="text-foreground font-medium">
          <span className="flex items-center gap-2">
            <Flash
              size={16}
              variant="Linear"
              color="currentColor"
              className="text-muted-foreground shrink-0"
            />
            {row.original.skill_name}
          </span>
        </TableCell>
      ),
    },
    {
      id: "collaborator",
      header: () => (
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
          <People size={14} variant="Bold" color="currentColor" />
          Collaborator
        </span>
      ),
      cell: ({ row }) => {
        const c = row.original.collaborator
        const displayName =
          [c.first_name, c.last_name].filter(Boolean).join(" ").trim() ||
          c.email
        return (
          <TableCell>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0">
                <UserAvatar
                  imageUrl={c.image_url}
                  firstName={c.first_name}
                  lastName={c.last_name}
                  className="h-9 w-9 text-xs"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-foreground truncate text-sm font-medium">
                  {displayName}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {c.email}
                </span>
              </div>
            </div>
          </TableCell>
        )
      },
    },
    {
      id: "status",
      header: () => (
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
          <MessageText size={14} variant="Bold" color="currentColor" />
          Status
        </span>
      ),
      cell: ({ row }) => (
        <TableCell>
          <StatusBadge row={row} />
        </TableCell>
      ),
      enableSorting: false,
    },
    {
      accessorKey: "created_at",
      header: () => (
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
          <Calendar size={14} variant="Bold" color="currentColor" />
          Date
        </span>
      ),
      cell: ({ row }) => (
        <TableCell className="text-muted-foreground text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Calendar
              size={14}
              variant="Linear"
              color="currentColor"
              className="shrink-0 opacity-70"
            />
            {format(new Date(row.original.created_at), "MMM d, yyyy HH:mm")}
          </span>
        </TableCell>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const pending = row.original.status === "PENDING"
        return (
          <TableCell className="text-right">
            <div className="flex items-center justify-end gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={cn(
                  "text-success hover:bg-success/10 hover:text-success",
                  !pending && "pointer-events-none opacity-40",
                )}
                disabled={!pending}
                aria-label="Approve skill request"
                onClick={(e) => {
                  e.stopPropagation()
                  onApprove(row.original)
                }}
              >
                <TickCircle size={20} variant="Bold" color="currentColor" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className={cn(
                  "text-destructive hover:bg-destructive/10 hover:text-destructive",
                  !pending && "pointer-events-none opacity-40",
                )}
                disabled={!pending}
                aria-label="Decline skill request"
                onClick={(e) => {
                  e.stopPropagation()
                  onDecline(row.original)
                }}
              >
                <Danger size={20} variant="Bold" color="currentColor" />
              </Button>
            </div>
          </TableCell>
        )
      },
    },
  ]
}
