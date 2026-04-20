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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Skill } from "@/types/skill"
import { TableCell } from "@/components/global/TableCell"
import { useSkillsPageStore } from "@/store/useSkillsPageStore"
import { useAuthStore } from "@/store/auth"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export const columns: ColumnDef<Skill>[] = [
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
      const isManagedByAdmin = row.original.created_by.system_role === "ADMIN"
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
      const isAdmin = created_by.system_role === "ADMIN"
      const authorName = `${created_by.first_name || ""} ${created_by.last_name || ""}`.trim() || "Unknown User"

      return (
        <TableCell>
          <div className="flex items-center gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-9 w-9">
                    <UserAvatar
                      imageUrl={created_by.image_url}
                      firstName={created_by.first_name}
                      lastName={created_by.last_name}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Created by {authorName} ({created_by.system_role})</p>
                  {updated_by && (
                    <p className="text-muted-foreground text-xs mt-1">
                      Last updated by {updated_by.first_name} {updated_by.last_name}
                    </p>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium leading-none">{authorName}</span>
              <span
                className={`inline-flex items-center gap-1 w-fit rounded px-1.5 py-0 text-[10px] uppercase font-medium ring-1 ring-inset ${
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
                {created_by.system_role}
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
        return <TableCell className="text-muted-foreground text-sm">—</TableCell>
      }

      const isAdmin = updated_by.system_role === "ADMIN"
      const authorName = `${updated_by.first_name || ""} ${updated_by.last_name || ""}`.trim() || "Unknown User"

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
              <span className="text-sm font-medium leading-none">{authorName}</span>
              <span
                className={`inline-flex items-center gap-1 w-fit rounded px-1.5 py-0 text-[10px] uppercase font-medium ring-1 ring-inset ${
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
    cell: ({ row }) => <SkillActions skill={row.original} />,
  },
]

/** Extracted to a proper component so we can call hooks (Zustand store). */
function SkillActions({ skill }: { skill: Skill }) {
  const role = useAuthStore((s) => s.user?.system_role)
  const openEditDialog = useSkillsPageStore((s) => s.openEditDialog)
  const requestDelete = useSkillsPageStore((s) => s.requestDelete)

  // HR can only edit/delete skills they own (created_by_role === "HR")
  // ADMIN can edit/delete everything
  const isRestricted = role === "HR" && skill.created_by.system_role === "ADMIN"

  return (
    <TableCell align="right" truncate={false}>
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
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuItem
            disabled={isRestricted}
            onClick={() => openEditDialog(skill)}
          >
            <Pencil className="mr-2 h-3.5 w-3.5" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={isRestricted}
            onClick={() => requestDelete(skill.id)}
            className="text-destructive focus:text-destructive focus:bg-destructive/10"
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Delete
          </DropdownMenuItem>
          {isRestricted && (
            <p className="text-muted-foreground px-2 py-1.5 text-[10px] italic">
              Admin-owned skill
            </p>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </TableCell>
  )
}
