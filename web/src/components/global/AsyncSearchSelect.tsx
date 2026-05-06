import * as React from "react"
import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface AsyncSearchSelectProps<T> {
  value?: T | null
  onSelect: (item: T | null) => void
  items: T[] | undefined
  isLoading: boolean
  searchQuery: string
  onSearchChange: (query: string) => void
  renderItem: (item: T) => React.ReactNode
  renderSelected: (item: T) => React.ReactNode
  getOptionValue: (item: T) => string
  placeholder?: string
  emptyMessage?: string
  className?: string
}

export function AsyncSearchSelect<T>({
  value,
  onSelect,
  items,
  isLoading,
  searchQuery,
  onSearchChange,
  renderItem,
  renderSelected,
  getOptionValue,
  placeholder = "Select item...",
  emptyMessage = "No results found.",
  className,
}: AsyncSearchSelectProps<T>) {
  const [open, setOpen] = React.useState(false)
  const hasQuery = searchQuery.trim().length > 0
  const visibleItems = hasQuery ? (items ?? []) : []

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
        >
          <div className="flex items-center gap-2 truncate">
            {value ? (
              renderSelected(value)
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command shouldFilter={false}>
          <div className="relative border-b">
            <Search className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2 opacity-50" />
            <input
              className="async-search-input placeholder:text-muted-foreground w-full bg-transparent pl-11 outline-none disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Type to search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <CommandList
            className="max-h-64 overflow-x-hidden overflow-y-auto"
            onWheel={(event) => event.stopPropagation()}
          >
            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
              </div>
            )}
            {!isLoading && !hasQuery && (
              <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 px-4 py-10 text-center text-sm">
                <Search className="size-5 opacity-60" />
                <span>Search to see results.</span>
              </div>
            )}
            {!isLoading && hasQuery && visibleItems.length === 0 && (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            )}
            <CommandGroup>
              {visibleItems.map((item) => {
                const optionValue = getOptionValue(item)
                const isSelected = value
                  ? getOptionValue(value) === optionValue
                  : false

                return (
                  <CommandItem
                    key={optionValue}
                    value={optionValue}
                    onSelect={() => {
                      onSelect(item)
                      setOpen(false)
                    }}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {renderItem(item)}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
