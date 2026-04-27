import { Calendar } from "@/components/ui/calendar"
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
import { Calendar as CalendarIcon } from "lucide-react"

type DatePickerFieldProps = {
  value: string // ISO string — keeps schema/types consistent
  onChange: (val: string) => void
  onBlur: () => void
  label?: string
  placeholder?: string
  hasError: boolean
  disabled?: boolean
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
        // CSS :has([aria-invalid="true"]) automatically colours this red — no conditional needed
        <FormLabel className="text-sm font-medium">
          {label}
        </FormLabel>
      )}

      <FormControl>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-invalid={hasError}
              className={cn(
                "form-control relative flex items-center justify-start pl-9 text-left font-normal cursor-pointer",
                !selected && "text-muted-foreground",
                className,
              )}
            >
              <div className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center justify-center [&>svg]:size-4">
                <CalendarIcon />
              </div>
              {selected ? format(selected, "PPP") : placeholder}
            </button>
          </PopoverTrigger>

          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={handleSelect}
              disabled={disabledDates}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </FormControl>

      {/* Normal document flow — was incorrectly absolute-positioned before */}
      {hasError && <FormMessage />}
    </FormItem>
  )
}

export default DatePickerField