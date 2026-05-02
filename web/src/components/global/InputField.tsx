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
  type?: "text" | "email" | "tel" | "date" | "password" | "number" | "url"
  value: string | number
  label?: string
  icon?: React.ReactNode
  placeholder?: string
  onBlur?: () => void
  onChange: (val: string) => void
  className?: string
  hasError: boolean
  disabled?: boolean
  isTextArea?: boolean
  rows?: number
}

const InputField = ({
  type = "text",
  hasError,
  disabled,
  label,
  icon,
  className,
  isTextArea = false,
  rows = 4,
  ...props
}: InputFieldProps) => {
  const [showPassword, setShowPassword] = useState(false)

  const isPassword = type === "password" && !isTextArea
  const currentType = isPassword && showPassword ? "text" : type

  // Dynamically switch element to avoid duplicating the entire wrapper logic
  const Component = isTextArea ? "textarea" : "input"

  return (
    <FormItem className="flex w-full flex-col gap-1.5 space-y-0">
      {label && (
        <FormLabel className="text-foreground text-sm font-medium">
          {label}
        </FormLabel>
      )}

      <FormControl>
        <div className="relative">
          {icon && (
            <div
              className={cn(
                "text-muted-foreground pointer-events-none absolute left-3.5 flex items-center justify-center transition-colors",
                isTextArea ? "top-3" : "top-1/2 -translate-y-1/2",
                "[&>svg]:size-5",
              )}
            >
              {icon}
            </div>
          )}

          <Component
            {...props}
            {...(!isTextArea && { type: currentType })}
            disabled={disabled}
            aria-invalid={hasError}
            rows={isTextArea ? rows : undefined}
            onChange={(e) => props.onChange(e.target.value)}
            className={cn(
              "form-control peer",
              hasError && "form-control-error",
              icon && "pl-10",
              isPassword && "pr-10",
              className,
            )}
          />

          {isPassword && props.value !== "" && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-3 -translate-y-1/2 rounded-sm transition-colors outline-none focus-visible:ring-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          )}
        </div>
      </FormControl>

      {hasError && <FormMessage />}
    </FormItem>
  )
}

export default InputField

