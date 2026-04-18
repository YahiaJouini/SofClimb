import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Pencil, Trash2, Lock, ShieldCheck, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Skill } from "@/types/skill"
import { getTableMeta } from "@/lib/table"
import { TableCell } from "@/components/global/TableCell"

export const columns: ColumnDef<Skill>[] = [
  {
    accessorKey: "name",
    header: "Skill Name",
    cell: ({ row }) => {
      const isManagedByAdmin = row.original.created_by_role === "ADMIN"
      return (
        <TableCell className="font-medium text-foreground">
          <div className="flex items-center gap-2">
            {row.original.name}
            {isManagedByAdmin && (
              <Lock className="h-3 w-3 shrink-0 text-amber-500" />
            )}
          </div>
        </TableCell>
      )
    },
  },
  {
    accessorKey: "created_by_role",
    header: "Ownership",
    cell: ({ row }) => {
      const role = row.original.created_by_role
      const isAdmin = role === "ADMIN"
      return (
        <TableCell>
          <span
            className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${isAdmin
              ? "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20"
              : "bg-muted text-muted-foreground ring-border"
              }`}
          >
            {isAdmin ? <ShieldCheck className="h-3 w-3" /> : <User className="h-3 w-3" />}
            {role}
          </span>
        </TableCell>
      )
    },
  },
  {
    accessorKey: "created_at",
    header: "Added",
    cell: ({ row }) => {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(row.original.created_at))

      return (
        <TableCell className="text-sm text-muted-foreground tabular-nums">
          {formatted}
        </TableCell>
      )
    },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row, table }) => {
      const skill = row.original
      const meta = getTableMeta(table)
      const isRestricted = meta.userRole === "HR" && skill.created_by_role === "ADMIN"

      return (
        <TableCell align="right" truncate={false}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => meta.onEdit?.(skill)}
              >
                <Pencil className="mr-2 h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => meta.onDelete?.(skill.id)}
                className="text-destructive focus:text-destructive focus:bg-destructive/10"
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
              {isRestricted && (
                <p className="px-2 py-1.5 text-[10px] text-muted-foreground italic">
                  Admin-owned skill
                </p>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      )
    },
  },
]