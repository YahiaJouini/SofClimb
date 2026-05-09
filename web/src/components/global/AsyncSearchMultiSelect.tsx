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

interface AsyncSearchMultiSelectProps<T> {
  values?: T[]
  onSelect: (items: T[]) => void
  items: T[] | undefined
  isLoading: boolean
  searchQuery: string
  onSearchChange: (query: string) => void
  renderItem: (item: T) => React.ReactNode
  getOptionValue: (item: T) => string
  placeholder?: string
  emptyMessage?: string
  className?: string
  disabled?: boolean
}

export function AsyncSearchMultiSelect<T>({
  values = [],
  onSelect,
  items,
  isLoading,
  searchQuery,
  onSearchChange,
  renderItem,
  getOptionValue,
  placeholder = "Select items...",
  emptyMessage = "No results found.",
  className,
  disabled = false,
}: AsyncSearchMultiSelectProps<T>) {
  const [open, setOpen] = React.useState(false)
  const hasQuery = searchQuery.trim().length > 0
  const visibleItems = hasQuery ? (items ?? []) : []

  const handleSelect = (item: T) => {
    const optionValue = getOptionValue(item)
    const isSelected = values.some((v) => getOptionValue(v) === optionValue)

    if (isSelected) {
      onSelect(values.filter((v) => getOptionValue(v) !== optionValue))
    } else {
      onSelect([...values, item])
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "h-auto min-h-10 w-full justify-between py-2 scale-none!",
            className,
          )}
        >
          <div className="flex flex-1 flex-wrap items-center gap-2 overflow-hidden text-left">
            {values.length > 0 ? (
              values.map((val, i) => (
                <div
                  key={getOptionValue(val)}
                  className="inline-flex items-center"
                >
                  {renderItem(val)}
                  {i < values.length - 1 && (
                    <span className="text-muted-foreground ml-1">,</span>
                  )}
                </div>
              ))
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
              className="async-search-input placeholder:text-muted-foreground w-full bg-transparent py-3 pl-11 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Type to search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={disabled}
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
            {!isLoading && !hasQuery && !disabled && (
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
                const isSelected = values.some(
                  (v) => getOptionValue(v) === optionValue,
                )

                return (
                  <CommandItem
                    key={optionValue}
                    value={optionValue}
                    onSelect={() => {
                      if (disabled) return
                      handleSelect(item)
                    }}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <div className="flex-1 truncate">{renderItem(item)}</div>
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
