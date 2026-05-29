import { useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { AsyncSearchMultiSelect } from "@/components/global/AsyncSearchMultiSelect"
import { useQuery } from "@tanstack/react-query"
import { getSkillsCascadingSearch, skillKeys } from "@/api/skill"
import type { SkillTiny } from "@/types/skill"

interface SkillMultiSelectProps {
  values?: SkillTiny[]
  onChange: (vals: SkillTiny[]) => void
  parentCategoryId?: number | null
  disabled?: boolean
}

export function SkillMultiSelect({
  values = [],
  onChange,
  parentCategoryId = null,
  disabled = false,
}: SkillMultiSelectProps) {
  const [query, setQuery] = useState("")
  const debouncedQuery = useDebounce(query, 300)

  const trimmed = debouncedQuery.trim()
  const shouldFetch = !disabled && trimmed.length > 0 && parentCategoryId !== null

  const { data, isLoading } = useQuery({
    queryKey: skillKeys.list({
      cascading: true,
      parentCategoryId,
      search: trimmed,
      page: 1,
      size: 100,
    }),
    queryFn: () =>
      getSkillsCascadingSearch({
        parentCategoryId: parentCategoryId as number,
        search: trimmed,
        page: 1,
        size: 100,
      }),
    enabled: shouldFetch,
  })

  return (
    <AsyncSearchMultiSelect<SkillTiny>
      values={values}
      onSelect={onChange}
      items={data?.items}
      isLoading={isLoading}
      searchQuery={query}
      onSearchChange={setQuery}
      getOptionValue={(item) => item.id.toString()}
      placeholder={disabled ? "Pick a category first…" : "Select skills..."}
      renderItem={(item) => <span className="text-sm">{item.name}</span>}
      disabled={disabled}
    />
  )
}
