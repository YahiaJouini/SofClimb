import type { ColumnDef } from "@tanstack/react-table"
import { TickCircle } from "iconsax-react"
import { format } from "date-fns"

import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { TableCell } from "@/components/global/TableCell"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { HrSkillRequestRow } from "@/types/hr/skill-request"

export function getSkillRequestColumns(
  onApprove: (row: HrSkillRequestRow) => void,
): ColumnDef<HrSkillRequestRow>[] {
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
      header: "Skill name",
      cell: ({ row }) => (
        <TableCell className="text-foreground font-medium">
          {row.original.skill_name}
        </TableCell>
      ),
    },
    {
      id: "collaborator",
      header: "Collaborator",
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
      accessorKey: "created_at",
      header: "Date",
      cell: ({ row }) => (
        <TableCell className="text-muted-foreground text-sm">
          {format(new Date(row.original.created_at), "MMM d, yyyy HH:mm")}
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
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="text-success hover:bg-success/10 hover:text-success"
              disabled={!pending}
              aria-label="Approve skill request"
              onClick={(e) => {
                e.stopPropagation()
                onApprove(row.original)
              }}
            >
              <TickCircle size={20} variant="Bold" color="currentColor" />
            </Button>
          </TableCell>
        )
      },
    },
  ]
}
