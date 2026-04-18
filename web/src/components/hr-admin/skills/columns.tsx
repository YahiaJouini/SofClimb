// @/components/hr/columns.tsx
import type { ColumnDef } from "@tanstack/react-table"
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Skill } from "@/types/skill"
import type { SystemRole } from "@/types/user"
import { getTableMeta } from "@/lib/table"
import { TableCell } from "@/components/global/TableCell"

export const columns: ColumnDef<Skill>[] = [
  {
    accessorKey: "name",
    header: "Skill Name",
    cell: ({ row }) => {
      const isManagedByAdmin = row.original.created_by_role === "ADMIN"

      return (
        <TableCell className="text-foreground font-semibold">
          <div className="flex items-center gap-2">
            {row.getValue("name")}
            {isManagedByAdmin && <Lock className="h-3 w-3 text-amber-500" />}
          </div>
        </TableCell>
      )
    },
  },
  {
    accessorKey: "created_by_role",
    header: "Ownership",
    cell: ({ row }) => {
      const role = row.getValue("created_by_role") as SystemRole
      const isAdmin = role === "ADMIN"

      return (
        <TableCell>
          <Badge
            variant={isAdmin ? "secondary" : "outline"}
            className="flex w-fit items-center gap-1.5 px-2 py-0.5 font-medium"
          >
            {isAdmin ? (
              <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
            ) : (
              <User className="text-muted-foreground h-3.5 w-3.5" />
            )}
            {role}
          </Badge>
        </TableCell>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const skill = row.original
      const meta = getTableMeta(table)

      const isRestricted =
        meta.userRole === "HR" && skill.created_by_role === "ADMIN"

      return (
        /* Note: align="right" for actions is standard UX.
           truncate={false} ensures the dropdown trigger button 
           isn't clipped by the container's overflow-hidden.
        */
        <TableCell align="right" truncate={false}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="hover:bg-muted h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => meta.onEdit?.(skill)}
                className="cursor-pointer"
              >
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => meta.onDelete?.(skill.id)}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>

              {isRestricted && (
                <>
                  <DropdownMenuSeparator />
                  <div className="text-muted-foreground px-2 py-1.5 text-[10px] italic">
                    Admin restricted
                  </div>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      )
    },
  },
]
