import type { ColumnDef } from "@tanstack/react-table"
import { Edit2, Trash, More } from "iconsax-react"
import { Checkbox } from "@/components/ui/checkbox"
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
import { TableCell } from "@/components/global/TableCell"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { AdminUser } from "@/types/admin/user"
import { SYSTEM_ROLES } from "@/config/constants"

const ROLE_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  ADMIN: "destructive",
  TALENT_MANAGER: "default",
  COLLABORATOR: "secondary",
}

export const getColumns = (
  onEdit: (user: AdminUser) => void,
  onDelete: (id: AdminUser["id"]) => void,
): ColumnDef<AdminUser>[] => [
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
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center px-1">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },

  // ── User Identity ─────────────────────────────────────────────────────
  {
    id: "user",
    header: "User",
    cell: ({ row }) => {
      const { first_name, last_name, email, image_url } = row.original
      const displayName =
        first_name || last_name
          ? `${first_name ?? ""} ${last_name ?? ""}`.trim()
          : null

      return (
        <TableCell>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0">
              <UserAvatar
                imageUrl={image_url}
                firstName={first_name}
                lastName={last_name}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-foreground truncate text-sm leading-none font-medium">
                {displayName ?? "—"}
              </span>
              <span className="text-muted-foreground truncate text-xs leading-none">
                {email}
              </span>
            </div>
          </div>
        </TableCell>
      )
    },
  },

  // ── System Role ───────────────────────────────────────────────────────
  {
    accessorKey: "system_role",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original.system_role
      return (
        <TableCell>
          <Badge variant={ROLE_VARIANT[role] ?? "outline"}>
            {SYSTEM_ROLES[role] ?? role}
          </Badge>
        </TableCell>
      )
    },
    filterFn: "equals",
  },

  // ── Department ────────────────────────────────────────────────────────
  {
    id: "department",
    header: "Department",
    cell: ({ row }) => (
      <TableCell className="text-sm">
        {row.original.department?.name ?? (
          <span className="text-muted-foreground italic">Unassigned</span>
        )}
      </TableCell>
    ),
  },

  // ── Job Position ──────────────────────────────────────────────────────
  {
    id: "job_position",
    header: "Job Position",
    cell: ({ row }) => (
      <TableCell className="text-sm">
        {row.original.job_position?.title ?? (
          <span className="text-muted-foreground italic">Unassigned</span>
        )}
      </TableCell>
    ),
  },

  // ── Onboarded Status ──────────────────────────────────────────────────
  {
    accessorKey: "is_onboarded",
    header: "Onboarded",
    cell: ({ row }) => {
      const onboarded = row.original.is_onboarded
      return (
        <TableCell>
          <Badge variant={onboarded ? "default" : "outline"}>
            {onboarded ? "Active" : "Pending"}
          </Badge>
        </TableCell>
      )
    },
  },

  // ── Created At ────────────────────────────────────────────────────────
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(row.original.created_at))

      return (
        <TableCell className="text-muted-foreground text-sm tabular-nums">
          {formatted}
        </TableCell>
      )
    },
  },

  // ── Actions ───────────────────────────────────────────────────────────
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const user = row.original

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground h-7 w-7"
              >
                <span className="sr-only">Open menu</span>
                <More size="16" variant="Outline" color="currentColor" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                User Management
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onEdit(user)}
                className="flex cursor-pointer items-center py-2"
              >
                <Edit2
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="mr-2.5"
                />
                <span className="text-sm font-medium">Edit User</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(user.id)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
              >
                <Trash
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="mr-2.5"
                />
                <span className="text-sm font-medium">Delete User</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
