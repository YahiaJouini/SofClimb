import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell } from "@/components/global/TableCell"
import { APPLICATION_STATUS_VARIANT, APPLICATION_STATUS_LABELS } from "@/config/constants"
import type { MyApplication } from "@/types/collaborator/project"
import { Eye, More, CloseCircle } from "iconsax-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function getApplicationColumns(
  onViewDetails: (application: MyApplication) => void,
  onWithdraw: (application: MyApplication) => void,
): ColumnDef<MyApplication>[] {
  return [
    {
      accessorKey: "project_name",
      header: "Project",
      cell: ({ row }) => (
        <TableCell>
          <span className="font-medium">{row.original.project_name}</span>
        </TableCell>
      ),
    },
    {
      accessorKey: "role_title",
      header: "Role",
      cell: ({ row }) => (
        <TableCell>
          <span>{row.original.role_title}</span>
        </TableCell>
      ),
    },
    {
      accessorKey: "applied_at",
      header: "Applied",
      cell: ({ row }) => (
        <TableCell>
          <span className="text-muted-foreground">
            {new Date(row.original.applied_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </TableCell>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <TableCell>
            <div className="flex flex-col items-start gap-1">
              <Badge
                variant={APPLICATION_STATUS_VARIANT[status] ?? "outline"}
                className="text-xs font-semibold"
              >
                {APPLICATION_STATUS_LABELS[status] ?? status}
              </Badge>
              {status === "REJECTED" && row.original.rejection_reason && (
                <span
                  className="text-destructive max-w-[150px] truncate text-[10px]"
                  title={row.original.rejection_reason}
                >
                  Reason: {row.original.rejection_reason.replace("_", " ")}
                </span>
              )}
            </div>
          </TableCell>
        )
      },
    },
    {
      accessorKey: "reviewed_at",
      header: "Reviewed",
      cell: ({ row }) => (
        <TableCell>
          {row.original.reviewed_at ? (
            <span className="text-muted-foreground">
              {new Date(row.original.reviewed_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          ) : (
            <span className="text-muted-foreground/60 text-xs italic">
              Awaiting review
            </span>
          )}
        </TableCell>
      ),
    },
    {
      id: "actions",
      header: () => <div className="pr-4 text-right">Actions</div>,
      cell: ({ row }) => {
        const app = row.original
        const isWithdrawEnabled =
          app.status === "PENDING" || app.status === "UNDER_REVIEW"

        return (
          <div className="flex justify-end pr-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-muted h-8 w-8 transition-colors"
                >
                  <More
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-muted-foreground"
                  />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                  Application
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="flex cursor-pointer items-center py-2"
                  onClick={() => onViewDetails(app)}
                >
                  <Eye
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="text-muted-foreground mr-2.5"
                  />
                  <span className="text-sm font-medium">View Details</span>
                </DropdownMenuItem>

                {isWithdrawEnabled && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
                      onClick={() => onWithdraw(app)}
                    >
                      <CloseCircle
                        size="16"
                        variant="Outline"
                        color="currentColor"
                        className="mr-2.5"
                      />
                      <span className="text-sm font-medium">Withdraw</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]
}
