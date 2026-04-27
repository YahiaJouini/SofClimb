import { Eye, EyeOff } from "lucide-react"
import React, { useState } from "react"
import { cn } from "@/lib/utils"
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

type InputFieldProps = {
  type?: "text" | "email" | "tel" | "date" | "password" | "number"
  value: string
  label?: string
  icon?: React.ReactNode
  placeholder?: string
  onBlur: () => void
  onChange: (val: string) => void
  className?: string
  hasError: boolean
  disabled?: boolean
}

const InputField = ({
  type = "text",
  hasError,
  disabled,
  label,
  icon,
  className,
  ...props
}: InputFieldProps) => {
  const [showPassword, setShowPassword] = useState(false)

  const isPassword = type === "password"
  const currentType = isPassword && showPassword ? "text" : type

  return (
    <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
      {label && (
        // CSS :has([aria-invalid="true"]) automatically colours this red — no conditional needed
        <FormLabel className="text-sm font-medium">
          {label}
        </FormLabel>
      )}

      <FormControl>
        <div className="relative">
          {icon && (
            <div className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center justify-center [&>svg]:size-4">
              {icon}
            </div>
          )}

          <input
            {...props}
            type={currentType}
            disabled={disabled}
            aria-invalid={hasError}
            onChange={(e) => props.onChange(e.target.value)}
            className={cn(
              "form-control",
              icon       && "pl-9",
              isPassword && "pr-9",
              className,
            )}
          />

          {isPassword && props.value !== "" && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-3 -translate-y-1/2 rounded-sm outline-none transition-colors focus-visible:ring-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          )}
        </div>
      </FormControl>

      {/* FormMessage pulls the actual error string from react-hook-form context */}
      {hasError && <FormMessage />}
    </FormItem>
  )
}

export default InputField