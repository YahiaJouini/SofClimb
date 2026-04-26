import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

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
    <div className="relative flex w-full flex-col gap-0.5">
      <FormItem>
        {label && (
          <FormLabel className="text-sm font-medium text-inherit!">
            {label}
          </FormLabel>
        )}
        <FormControl>
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  disabled={disabled}
                  className={cn(
                    "w-full justify-start font-normal transition-all outline-none pl-11",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    !selected && "text-muted-foreground",
                    className,
                  )}
                  data-slot="input" // Treat as input for global styling
                >
                  {selected ? format(selected, "PPP") : placeholder}
                </Button>
                <div className="absolute top-1/2 left-3.5 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                  <CalendarIcon className="text-muted-foreground h-5 w-5 shrink-0 opacity-80" />
                </div>
              </div>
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
        {hasError && (
          <FormMessage className="absolute top-0 right-0 text-[13px] text-red-400">
            This field has an error
          </FormMessage>
        )}
      </FormItem>
    </div>
  )
}

export default DatePickerField
