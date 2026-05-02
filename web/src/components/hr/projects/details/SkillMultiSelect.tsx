import { useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { AsyncSearchMultiSelect } from "@/components/global/AsyncSearchMultiSelect"
import { useSkills } from "@/hooks/query/useSkill"
import type { SkillTiny } from "@/types/skill"

interface SkillMultiSelectProps {
  values?: SkillTiny[]
  onChange: (vals: SkillTiny[]) => void
}

export function SkillMultiSelect({
  values = [],
  onChange,
}: SkillMultiSelectProps) {
  const [query, setQuery] = useState("")
  const debouncedQuery = useDebounce(query, 300)

  const { data, isLoading } = useSkills({
    size: 100,
    page: 1,
    search: debouncedQuery,
    categoryId: null,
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
      placeholder="Select skills..."
      renderItem={(item) => <span className="text-sm">{item.name}</span>}
    />
  )
}
