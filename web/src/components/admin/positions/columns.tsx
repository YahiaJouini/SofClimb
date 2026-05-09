import type { ColumnDef } from "@tanstack/react-table"
import { Edit2, Trash, More } from "iconsax-react"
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
import type { Position } from "@/types/admin/user"

export const getColumns = (
  onEdit: (pos: Position) => void,
  onDelete: (id: Position["id"]) => void,
): ColumnDef<Position>[] => [
  // ── Title ─────────────────────────────────────────────────────────────
  {
    accessorKey: "title",
    header: "Position Title",
    cell: ({ row }) => (
      <TableCell className="text-foreground font-medium">
        {row.original.title}
      </TableCell>
    ),
  },

  // ── Description ───────────────────────────────────────────────────────
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <TableCell className="text-muted-foreground max-w-xs truncate text-sm">
        {row.original.description ?? (
          <span className="italic">No description</span>
        )}
      </TableCell>
    ),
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
      const pos = row.original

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
                Job Position
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onEdit(pos)}
                className="flex cursor-pointer items-center py-2"
              >
                <Edit2
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="mr-2.5"
                />
                <span className="text-sm font-medium">Edit Position</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(pos.id)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
              >
                <Trash
                  size="16"
                  variant="Outline"
                  color="currentColor"
                  className="mr-2.5"
                />
                <span className="text-sm font-medium">Delete Position</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
