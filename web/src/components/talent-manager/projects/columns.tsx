import { Link } from "@tanstack/react-router"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Eye,
  MoreHorizontal,
  Pencil,
  Trash,
  Briefcase,
  Calendar,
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
import { UserAvatar } from "@/components/global/UserAvatar"
import { TableCell } from "@/components/global/TableCell"
import { STATUS_VARIANT } from "@/config/constants"
import type { Project } from "@/types/project"

export const getProjectColumns = (
  onEdit?: (project: Project) => void,
  onArchive?: (id: string) => void,
  onDelete?: (id: string) => void,
): ColumnDef<Project>[] => [
  {
    accessorKey: "name",
    header: "Project",
    cell: ({ row }) => (
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
            <Briefcase className="text-primary h-4 w-4" />
          </div>
          <div className="max-w-[300px] min-w-0">
            <p className="text-foreground text-sm font-semibold tracking-tight">
              {row.original.name}
            </p>
            {row.original.description && (
              <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-relaxed">
                {row.original.description}
              </p>
            )}
          </div>
        </div>
      </TableCell>
    ),
  },
  {
    accessorKey: "lead",
    header: "Project Lead",
    cell: ({ row }) => {
      const lead = row.original.lead
      if (!lead)
        return (
          <TableCell>
            <span className="text-muted-foreground text-xs italic">
              No lead
            </span>
          </TableCell>
        )
      return (
        <TableCell>
          <div className="flex items-center gap-3">
            <div className="ring-background h-8 w-8 overflow-hidden rounded-full shadow-sm ring-2">
              <UserAvatar
                imageUrl={lead.image_url}
                firstName={lead.first_name}
                lastName={lead.last_name}
              />
            </div>
            <div className="min-w-0">
              <p className="text-foreground truncate text-sm font-medium">
                {lead.first_name} {lead.last_name}
              </p>
              <p className="text-muted-foreground truncate text-[10px] font-bold tracking-widest uppercase">
                Project Lead
              </p>
            </div>
          </div>
        </TableCell>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <TableCell>
        <Badge
          variant={STATUS_VARIANT[row.original.status]}
          className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
        >
          {row.original.status}
        </Badge>
      </TableCell>
    ),
  },
  {
    id: "staffing",
    header: "Staffing",
    cell: ({ row }) => (
      <TableCell>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="bg-muted h-1.5 max-w-[80px] flex-1 overflow-hidden rounded-full">
              <div
                className="bg-primary h-full transition-all duration-500"
                style={{
                  width: `${(row.original.fulfilled_count / Math.max(1, row.original.roles_count)) * 100}%`,
                }}
              />
            </div>
            <span className="text-[10px] font-bold tabular-nums">
              {Math.round(
                (row.original.fulfilled_count /
                  Math.max(1, row.original.roles_count)) *
                  100,
              )}
              %
            </span>
          </div>
          <span className="text-muted-foreground text-[11px] font-medium">
            <span className="text-foreground font-bold">
              {row.original.fulfilled_count}
            </span>
            /{row.original.roles_count} roles filled
          </span>
        </div>
      </TableCell>
    ),
  },
  {
    accessorKey: "start_date",
    header: "Timeline",
    cell: ({ row }) => (
      <TableCell>
        <div className="text-muted-foreground flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span className="text-xs font-medium tabular-nums">
            {new Date(row.original.start_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </TableCell>
    ),
  },
  {
    id: "actions",
    header: () => <div className="pr-4 text-right">Actions</div>,
    cell: ({ row }) => {
      const project = row.original

      return (
        <div className="flex justify-end pr-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-muted h-8 w-8 transition-colors"
              >
                <MoreHorizontal className="text-muted-foreground h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                Management
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  to="/talent-manager/projects/details/$projectId"
                  params={{ projectId: project.id }}
                  search={(prev: any) => prev}
                  className="flex cursor-pointer items-center py-2"
                >
                  <Eye className="text-muted-foreground mr-2.5 h-4 w-4" />
                  <span className="text-sm font-medium">View Details</span>
                </Link>
              </DropdownMenuItem>
              {onEdit && (
                <DropdownMenuItem
                  className="flex cursor-pointer items-center py-2"
                  onClick={() => onEdit(project)}
                >
                  <Pencil className="text-muted-foreground mr-2.5 h-4 w-4" />
                  <span className="text-sm font-medium">Edit Settings</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {onArchive && (
                <DropdownMenuItem
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
                  onClick={() => onArchive(project.id)}
                >
                  <Trash className="mr-2.5 h-4 w-4" />
                  <span className="text-sm font-medium">Archive Project</span>
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
                  onClick={() => onDelete(project.id)}
                >
                  <Trash className="mr-2.5 h-4 w-4" />
                  <span className="text-sm font-medium">
                    Delete Permanently
                  </span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
