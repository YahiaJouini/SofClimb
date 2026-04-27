import type { ColumnDef } from "@tanstack/react-table"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Pencil, Trash2, Hash, Layers } from "lucide-react"
import { TableCell } from "@/components/global/TableCell"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { HRCategory } from "@/types/hr/category"

export const getColumns = (
  onEdit: (category: HRCategory) => void,
  onDelete: (id: HRCategory["id"]) => void,
): ColumnDef<HRCategory>[] => [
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
  {
    accessorKey: "name",
    header: "Category Name",
    cell: ({ row }) => {
      return (
        <TableCell className="text-foreground font-medium">
          <div className="flex items-center gap-2">
            <Layers className="text-muted-foreground h-4 w-4 shrink-0" />
            {row.original.name}
          </div>
        </TableCell>
      )
    },
  },
  {
    accessorKey: "slug",
    header: "Slug",
    cell: ({ row }) => {
      return (
        <TableCell className="text-muted-foreground font-mono text-xs">
          {row.original.slug}
        </TableCell>
      )
    },
  },
  {
    accessorKey: "parent_name",
    header: "Parent Category",
    cell: ({ row }) => {
      const parentName = row.original.parent_name
      return (
        <TableCell>
          {parentName ? (
            <span className="bg-secondary/50 text-secondary-foreground ring-secondary/20 inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset">
              {parentName}
            </span>
          ) : (
            <span className="text-muted-foreground text-sm">—</span>
          )}
        </TableCell>
      )
    },
  },
  {
    accessorKey: "skill_count",
    header: "Skills",
    cell: ({ row }) => {
      return (
        <TableCell>
          <div className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold">
            <Hash className="h-3 w-3" />
            {row.original.skill_count}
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
      const category = row.original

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
                Category Management
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => onEdit(category)}
                className="flex cursor-pointer items-center py-2"
              >
                <Pencil className="text-muted-foreground mr-2.5 h-4 w-4" />
                <span className="text-sm font-medium">Edit Category</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(category.id)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive flex cursor-pointer items-center py-2"
              >
                <Trash2 className="mr-2.5 h-4 w-4" />
                <span className="text-sm font-medium">Delete Category</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]
