import { useMemo, useState } from "react"
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Check, ChevronsUpDown, Import, Trash2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { generateSlug } from "@/lib/helpers"
import { useCategories } from "@/hooks/query/useCategory"
import type { CategoryTree } from "@/types/category"
import type { StagedSkill } from "@/types/talent-manager/skill"

type Props = {
  skills: StagedSkill[]
  onChange: (skills: StagedSkill[]) => void
  onImport: () => void
  onDiscard: () => void
  isImporting: boolean
}

function flattenCategories(trees: CategoryTree[]): { id: number; name: string }[] {
  const result: { id: number; name: string }[] = []
  const walk = (nodes: CategoryTree[]) => {
    for (const node of nodes) {
      result.push({ id: node.id, name: node.name })
      if (node.subcategories?.length) walk(node.subcategories)
    }
  }
  walk(trees)
  return result
}

function CategoryCell({
  categoryId,
  categoryName,
  onCategoryChange,
}: {
  categoryId: number
  categoryName: string
  onCategoryChange: (id: number, name: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const { data: categoryTree } = useCategories({ count: false })

  const flatCats = useMemo(
    () => (categoryTree ? flattenCategories(categoryTree) : []),
    [categoryTree],
  )

  const filtered = useMemo(
    () =>
      search.trim()
        ? flatCats.filter((c) =>
            c.name.toLowerCase().includes(search.toLowerCase()),
          )
        : flatCats,
    [flatCats, search],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          role="combobox"
          className="h-8 w-full max-w-48 justify-between text-xs"
        >
          <span className="truncate">{categoryName}</span>
          <ChevronsUpDown className="ml-1 h-3 w-3 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="start">
        <Command shouldFilter={false}>
          <div className="relative border-b">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-3.5 -translate-y-1/2 opacity-50" />
            <input
              className="placeholder:text-muted-foreground w-full bg-transparent py-2 pl-9 pr-3 text-sm outline-none"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <CommandList className="max-h-48">
            {filtered.length === 0 && (
              <CommandEmpty>No categories found.</CommandEmpty>
            )}
            <CommandGroup>
              {filtered.map((cat) => (
                <CommandItem
                  key={cat.id}
                  value={String(cat.id)}
                  onSelect={() => {
                    onCategoryChange(cat.id, cat.name)
                    setOpen(false)
                    setSearch("")
                  }}
                  className="cursor-pointer text-xs"
                >
                  <Check
                    className={cn(
                      "mr-2 h-3 w-3",
                      cat.id === categoryId ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {cat.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export function StagingTable({
  skills,
  onChange,
  onImport,
  onDiscard,
  isImporting,
}: Props) {
  const selectedCount = skills.filter((s) => s.selected).length

  const updateSkill = (id: string, patch: Partial<StagedSkill>) => {
    onChange(
      skills.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    )
  }

  const toggleAll = (checked: boolean) => {
    onChange(skills.map((s) => ({ ...s, selected: checked })))
  }

  const columns: ColumnDef<StagedSkill>[] = useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getRowModel().rows.every((r) => r.original.selected)
            }
            onCheckedChange={(checked) => toggleAll(!!checked)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.original.selected}
            onCheckedChange={(checked) =>
              updateSkill(row.original.id, { selected: !!checked })
            }
            aria-label="Select row"
          />
        ),
        size: 40,
      },
      {
        accessorKey: "name",
        header: "Skill Name",
        cell: ({ row }) => (
          <Input
            value={row.original.name}
            onChange={(e) => {
              const name = e.target.value
              updateSkill(row.original.id, {
                name,
                slug: generateSlug(name),
              })
            }}
            className="h-8 text-sm"
          />
        ),
        size: 220,
      },
      {
        accessorKey: "category_name",
        header: "Category",
        cell: ({ row }) => (
          <CategoryCell
            categoryId={row.original.category_id}
            categoryName={row.original.category_name}
            onCategoryChange={(id, name) =>
              updateSkill(row.original.id, {
                category_id: id,
                category_name: name,
              })
            }
          />
        ),
        size: 200,
      },
      {
        accessorKey: "justification",
        header: "Justification",
        cell: ({ row }) => (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-muted-foreground max-w-64 truncate text-xs">
                  {row.original.justification}
                </p>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-80">
                <p className="text-xs">{row.original.justification}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ),
        size: 260,
      },
    ],
    [skills],
  )

  const table = useReactTable({
    data: skills,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  })

  return (
    <div className="border-border bg-card flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-foreground text-sm font-semibold">
            AI Generated Skills
          </h3>
          <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-medium">
            {skills.length} skills
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onDiscard}
            disabled={isImporting}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Discard
          </Button>
          <Button
            size="sm"
            onClick={onImport}
            disabled={selectedCount === 0 || isImporting}
          >
            <Import className="mr-1.5 h-3.5 w-3.5" />
            {isImporting
              ? "Importing…"
              : `Import Selected (${selectedCount})`}
          </Button>
        </div>
      </div>

      <div className="overflow-auto rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} style={{ width: header.getSize() }}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-16 text-center"
                >
                  No skills to display.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
