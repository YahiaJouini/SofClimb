import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell } from "@/components/global/TableCell"
import { APPLICATION_STATUS_VARIANT } from "@/config/constants"
import type { MyApplication } from "@/types/collaborator/project"
import { XCircle } from "lucide-react"

const APPLICATION_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  REVIEWING: "Reviewing",
  INTERVIEWING: "Interviewing",
  OFFER_EXTENDED: "Offer Extended",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
}

export function getApplicationColumns(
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
                <span className="text-[10px] text-destructive max-w-[150px] truncate" title={row.original.rejection_reason}>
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
              {new Date(row.original.reviewed_at).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                },
              )}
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
      header: "",
      cell: ({ row }) => {
        if (row.original.status !== "PENDING") return null
        return (
          <TableCell>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onWithdraw(row.original)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5 text-xs"
            >
              <XCircle className="h-3.5 w-3.5" />
              Withdraw
            </Button>
          </TableCell>
        )
      },
    },
  ]
}
