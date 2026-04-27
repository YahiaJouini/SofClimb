import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import {
  MoreHorizontal,
  User,
  UserSearch,
  CalendarDays,
  Send,
  Ban,
  UserCheck,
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
import { TableCell } from "@/components/global/TableCell"
import { UserAvatar } from "@/components/global/UserAvatar"
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_VARIANT,
} from "@/config/constants"
import type { ProjectApplication } from "@/types/project"
import type { ApplicationReviewStatus } from "@/types/project"

export function getApplicationColumns({
  onViewProfile,
  onChangeStatus,
}: {
  onViewProfile: (collaboratorId: string) => void
  onChangeStatus: (
    app: ProjectApplication,
    newStatus: ApplicationReviewStatus,
  ) => void
}): ColumnDef<ProjectApplication>[] {
  return [
    {
      accessorKey: "collaborator",
      header: "Candidate",
      cell: ({ row }) => {
        const collab = row.original.collaborator
        return (
          <TableCell>
            <div className="flex items-center gap-3">
              <UserAvatar
                imageUrl={collab.image_url}
                firstName={collab.first_name}
                lastName={collab.last_name}
                className="h-8 w-8"
              />
              <div className="flex flex-col">
                <span className="font-medium">
                  {collab.first_name} {collab.last_name}
                </span>
                <span className="text-muted-foreground text-xs">
                  {collab.current_position_title ?? "No position"}
                </span>
              </div>
            </div>
          </TableCell>
        )
      },
    },
    {
      accessorKey: "role_title",
      header: "Project & Role",
      cell: ({ row }) => (
        <TableCell>
          <div className="flex flex-col">
            <span className="font-medium">{row.original.role_title}</span>
            <span className="text-muted-foreground text-xs">
              {row.original.project_name}
            </span>
          </div>
        </TableCell>
      ),
    },
    {
      accessorKey: "applied_at",
      header: "Applied Date",
      cell: ({ row }) => (
        <TableCell>
          <span className="text-muted-foreground whitespace-nowrap">
            {format(new Date(row.original.applied_at), "PP")}
          </span>
        </TableCell>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
      },
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <TableCell>
            <Badge
              variant={APPLICATION_STATUS_VARIANT[status] ?? "outline"}
              className="text-[10px] font-semibold tracking-wider whitespace-nowrap uppercase"
            >
              {APPLICATION_STATUS_LABELS[status] ?? status}
            </Badge>
          </TableCell>
        )
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const app = row.original
        const status = app.status

        return (
          <TableCell>
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                    Staffing Actions
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onViewProfile(app.collaborator.id)}
                    className="flex cursor-pointer items-center py-2"
                  >
                    <User className="text-muted-foreground mr-2.5 h-4 w-4" />
                    <span className="text-sm font-medium">
                      View Candidate Profile
                    </span>
                  </DropdownMenuItem>

                  {status !== "ACCEPTED" &&
                    status !== "REJECTED" &&
                    status !== "WITHDRAWN" && (
                      <>
                        <DropdownMenuSeparator />
                        {status === "PENDING" && (
                          <DropdownMenuItem
                            onClick={() => onChangeStatus(app, "REVIEWING")}
                            className="flex cursor-pointer items-center py-2"
                          >
                            <UserSearch className="text-muted-foreground mr-2.5 h-4 w-4" />
                            <span className="text-sm font-medium">
                              Move to Reviewing
                            </span>
                          </DropdownMenuItem>
                        )}
                        {(status === "PENDING" || status === "REVIEWING") && (
                          <DropdownMenuItem
                            onClick={() => onChangeStatus(app, "INTERVIEWING")}
                            className="flex cursor-pointer items-center py-2"
                          >
                            <CalendarDays className="text-muted-foreground mr-2.5 h-4 w-4" />
                            <span className="text-sm font-medium">
                              Move to Interviewing
                            </span>
                          </DropdownMenuItem>
                        )}
                        {(status === "INTERVIEWING" ||
                          status === "REVIEWING") && (
                          <DropdownMenuItem
                            onClick={() =>
                              onChangeStatus(app, "OFFER_EXTENDED")
                            }
                            className="flex cursor-pointer items-center py-2"
                          >
                            <Send className="text-muted-foreground mr-2.5 h-4 w-4" />
                            <span className="text-sm font-medium">
                              Extend Offer
                            </span>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          className="flex cursor-pointer items-center py-2 text-green-600 focus:bg-green-50 focus:text-green-700"
                          onClick={() => onChangeStatus(app, "ACCEPTED")}
                        >
                          <UserCheck className="mr-2.5 h-4 w-4" />
                          <span className="text-sm font-medium">
                            Accept Candidate
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
                          onClick={() => onChangeStatus(app, "REJECTED")}
                        >
                          <Ban className="mr-2.5 h-4 w-4" />
                          <span className="text-sm font-medium">
                            Reject Candidate
                          </span>
                        </DropdownMenuItem>
                      </>
                    )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </TableCell>
        )
      },
    },
  ]
}
