import { SearchNormal } from "iconsax-react"
import { useEffect, useRef, useState } from "react"

import { useDebounce } from "@/hooks/use-debounce"
import { Input } from "@/components/ui/input"

function normalizeSearchProp(v: string | null | undefined): string {
  if (v == null) return ""
  const t = String(v).trim()
  if (t === "null" || t === "undefined") return ""
  return t
}

function toCommittedSearch(v: string): string | null {
  const t = v.trim()
  return t.length > 0 ? t : null
}

type TableSearchInputProps = {
  value: string | null | undefined
  onSearchChange: (value: string | null) => void
  placeholder?: string
  debounceMs?: number
  className?: string
}

export function TableSearchInput({
  value,
  onSearchChange,
  placeholder = "Search...",
  debounceMs = 350,
  className,
}: TableSearchInputProps) {
  const [localValue, setLocalValue] = useState(() => normalizeSearchProp(value))
  const debouncedValue = useDebounce(localValue, debounceMs)
  const onSearchChangeRef = useRef(onSearchChange)
  onSearchChangeRef.current = onSearchChange

  useEffect(() => {
    setLocalValue(normalizeSearchProp(value))
  }, [value])

  useEffect(() => {
    const next = toCommittedSearch(debouncedValue)
    const current = toCommittedSearch(normalizeSearchProp(value))
    if (next === current) return
    onSearchChangeRef.current(next)
  }, [debouncedValue, value])

  return (
    <div className={className ?? "relative w-full max-w-md"}>
      <SearchNormal
        size="18"
        variant="Outline"
        color="currentColor"
        className="text-muted-foreground absolute top-1/2 left-3.5 -translate-y-1/2"
      />
      <Input
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="bg-background border-border h-10 w-full rounded-md pl-11 text-sm shadow-sm"
      />
    </div>
  )
}
