import { Link } from "@tanstack/react-router"
import type { ColumnDef } from "@tanstack/react-table"
import { Eye, MoreHorizontal } from "lucide-react"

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
import { STATUS_VARIANT } from "@/config/constants"
import type { Project } from "@/types/hr/project"

export const projectColumns: ColumnDef<Project>[] = [
  {
    accessorKey: "name",
    header: "Project",
    cell: ({ row }) => (
      <div className="min-w-0 max-w-[200px] xl:max-w-[300px]">
        <p className="text-foreground truncate text-sm font-medium">
          {row.original.name}
        </p>
        {row.original.description && (
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {row.original.description}
          </p>
        )}
      </div>
    ),
  },
  {
    accessorKey: "lead",
    header: "Project Lead",
    cell: ({ row }) => {
      const lead = row.original.lead
      return (
        <div className="flex items-center gap-2">
          <div className="h-7 w-7">
            <UserAvatar
              imageUrl={lead.image_url}
              firstName={lead.first_name}
              lastName={lead.last_name}
            />
          </div>
          <div className="min-w-0">
            <p className="text-foreground truncate text-sm">
              {lead.first_name} {lead.last_name}
            </p>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status]}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "staffing",
    header: "Staffing",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        <span className="text-foreground font-medium">
          {row.original.fulfilled_count}
        </span>
        /{row.original.needs_count} filled
      </span>
    ),
  },
  {
    accessorKey: "start_date",
    header: "Start",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {new Date(row.original.start_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </span>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const project = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                to="/hr/projects/$projectId"
                params={{ projectId: project.id }}
                search={(prev: any) => prev}
                className="flex cursor-pointer items-center"
              >
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
