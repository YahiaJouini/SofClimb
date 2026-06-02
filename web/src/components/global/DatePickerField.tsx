import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Calendar as CalendarIcon, CloseCircle } from "iconsax-react"

type DatePickerFieldProps = {
  value: string
  onChange: (val: string) => void
  onBlur: () => void
  label?: string
  placeholder?: string
  hasError: boolean
  disabled?: boolean
  clearable?: boolean
  disabledDates?: (date: Date) => boolean
  className?: string
}

const DatePickerField = ({
  value,
  onChange,
  onBlur,
  label,
  placeholder = "Pick a date",
  hasError,
  disabled,
  clearable,
  disabledDates,
  className,
}: DatePickerFieldProps) => {
  const selected = value ? new Date(value) : undefined

  const handleSelect = (date: Date | undefined) => {
    onChange(date ? format(date, "yyyy-MM-dd") : "")
    onBlur()
  }

  return (
    <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
      {label && (
        <FormLabel className="text-foreground text-sm font-medium">
          {label}
        </FormLabel>
      )}

      <FormControl>
        <div className="relative">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                disabled={disabled}
                aria-invalid={hasError}
                className={cn(
                  "form-control relative flex w-full cursor-pointer items-center justify-start pl-10 text-left font-normal",
                  hasError && "form-control-error",
                  !selected && "text-muted-foreground/60",
                  selected && "text-foreground",
                  clearable && selected && "pr-9",
                  className,
                )}
              >
                <div className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 items-center justify-center transition-colors [&>svg]:size-5">
                  <CalendarIcon variant="Outline" color="currentColor" />
                </div>
                {selected ? format(selected, "PPP") : placeholder}
              </button>
            </PopoverTrigger>

            {/* Removed the inline width style. Restored w-auto so the calendar sets the size. */}
            <PopoverContent align="start" className="w-auto p-0">
              <CalendarComponent
                mode="single"
                selected={selected}
                onSelect={handleSelect}
                disabled={disabledDates}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {clearable && selected && !disabled && (
            <button
              type="button"
              onClick={() => {
                onChange("")
                onBlur()
              }}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
              aria-label="Clear date"
            >
              <CloseCircle size="16" variant="Outline" color="currentColor" />
            </button>
          )}
        </div>
      </FormControl>

      {hasError && <FormMessage />}
    </FormItem>
  )
}

export default DatePickerField

