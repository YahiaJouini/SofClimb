import type { ColumnDef } from "@tanstack/react-table"
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { HRSkill } from "@/types/hr/skill"
import { TableCell } from "@/components/global/TableCell"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { SystemRole } from "@/types/user"

export const getColumns = (
  userRole: SystemRole | undefined,
  onEdit: (skill: HRSkill) => void,
  onDelete: (id: HRSkill["id"]) => void,
): ColumnDef<HRSkill>[] => [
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

  // ── Skill name ─────────────────────────────────────────────────────────
  {
    accessorKey: "name",
    header: "Skill Name",
    cell: ({ row }) => {
      const isManagedByAdmin = row.original.created_by?.system_role === "ADMIN"
      return (
        <TableCell className="text-foreground font-medium">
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
    id: "author",
    header: "Author",
    cell: ({ row }) => {
      const { created_by, updated_by } = row.original
      const isAdmin = created_by?.system_role === "ADMIN"
      const authorName = created_by
        ? `${created_by.first_name || ""} ${created_by.last_name || ""}`.trim() ||
          "Unknown User"
        : "Unknown User"
      const creatorRole = created_by?.system_role ?? "UNKNOWN"

      return (
        <TableCell>
          <div className="flex items-center gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-9 w-9">
                    <UserAvatar
                      imageUrl={created_by?.image_url}
                      firstName={created_by?.first_name}
                      lastName={created_by?.last_name}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Created by {authorName} ({creatorRole})
                  </p>
                  {updated_by && (
                    <p className="text-muted-foreground mt-1 text-xs">
                      Last updated by {updated_by.first_name}{" "}
                      {updated_by.last_name}
                    </p>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="flex flex-col gap-1">
              <span className="text-sm leading-none font-medium">
                {authorName}
              </span>
              <span
                className={`inline-flex w-fit items-center gap-1 rounded px-1.5 py-0 text-[10px] font-medium uppercase ring-1 ring-inset ${
                  isAdmin
                    ? "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20"
                    : "bg-muted text-muted-foreground ring-border"
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="h-2.5 w-2.5" />
                ) : (
                  <User className="h-2.5 w-2.5" />
                )}
                {creatorRole}
              </span>
            </div>
          </div>
        </TableCell>
      )
    },
  },

  {
    id: "updated_by",
    header: "Last Updated By",
    cell: ({ row }) => {
      const { updated_by } = row.original

      if (!updated_by) {
        return (
          <TableCell className="text-muted-foreground text-sm">—</TableCell>
        )
      }

      const isAdmin = updated_by.system_role === "ADMIN"
      const authorName =
        `${updated_by.first_name || ""} ${updated_by.last_name || ""}`.trim() ||
        "Unknown User"

      return (
        <TableCell>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9">
              <UserAvatar
                imageUrl={updated_by.image_url}
                firstName={updated_by.first_name}
                lastName={updated_by.last_name}
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm leading-none font-medium">
                {authorName}
              </span>
              <span
                className={`inline-flex w-fit items-center gap-1 rounded px-1.5 py-0 text-[10px] font-medium uppercase ring-1 ring-inset ${
                  isAdmin
                    ? "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20"
                    : "bg-muted text-muted-foreground ring-border"
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="h-2.5 w-2.5" />
                ) : (
                  <User className="h-2.5 w-2.5" />
                )}
                {updated_by.system_role}
              </span>
            </div>
          </div>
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
        <TableCell className="text-muted-foreground text-sm tabular-nums">
          {formatted}
        </TableCell>
      )
    },
  },
  {
    id: "actions",
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const skill = row.original
      const isRestricted =
        userRole === "HR" && skill.created_by?.system_role === "ADMIN"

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
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                Skill Management
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => onEdit(skill)}
                className="flex cursor-pointer items-center py-2"
              >
                <Pencil className="text-muted-foreground mr-2.5 h-4 w-4" />
                <span className="text-sm font-medium">Edit Skill</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isRestricted}
                onClick={() => onDelete(skill.id)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
              >
                <Trash2 className="mr-2.5 h-4 w-4" />
                <span className="text-sm font-medium">Delete Skill</span>
              </DropdownMenuItem>
              {isRestricted && (
                <div className="bg-muted/50 mt-1 px-2 py-1.5 rounded-sm">
                  <p className="text-muted-foreground text-[10px] italic leading-tight">
                    Admin-owned: Edit restricted
                  </p>
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
