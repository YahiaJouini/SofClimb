import { useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { CollaboratorTiny } from "@/types/collaborator"
import { AsyncSearchSelect } from "@/components/global/AsyncSearchSelect"
import { useCollaborators } from "@/hooks/query/talent-manager/useCollaborator"
import { Badge } from "@/components/ui/badge"

export function CollaboratorSelect({
  value,
  onChange,
}: {
  value?: CollaboratorTiny | null
  onChange: (val: CollaboratorTiny | null) => void
}) {
  const [query, setQuery] = useState("")
  const debouncedQuery = useDebounce(query, 300)

  const { data, isLoading } = useCollaborators({
    q: debouncedQuery,
  })

  return (
    <AsyncSearchSelect<CollaboratorTiny>
      value={value}
      onSelect={onChange}
      items={data?.items}
      isLoading={isLoading}
      searchQuery={query}
      onSearchChange={setQuery}
      getOptionValue={(c) => c.id}
      placeholder="Search by name or email…"
      className="h-11"
      renderSelected={(c) => (
        <div className="flex items-center gap-2.5 text-left">
          <UserAvatar
            imageUrl={c.image_url}
            firstName={c.first_name}
            lastName={c.last_name}
            className="h-7 w-7"
          />
          <span className="text-foreground truncate text-sm font-medium">
            {c.first_name} {c.last_name}
            {c.current_position_title && (
              <span className="text-muted-foreground ml-1 font-normal">
                — {c.current_position_title}
              </span>
            )}
          </span>
        </div>
      )}
      renderItem={(c) => (
        <div className="flex items-center gap-3">
          <UserAvatar
            imageUrl={c.image_url}
            firstName={c.first_name}
            lastName={c.last_name}
            className="h-9 w-9"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-foreground truncate text-sm font-medium">
                {c.first_name} {c.last_name}
              </p>
              {c.mobility_status === "OPEN" && (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 shrink-0 px-1.5 py-0 text-[10px] font-semibold">
                  Open
                </Badge>
              )}
            </div>
            {c.current_position_title && (
              <p className="text-muted-foreground truncate text-xs">
                {c.current_position_title}
              </p>
            )}
            <p className="text-muted-foreground/70 truncate text-[11px]">
              {c.email}
            </p>
          </div>
        </div>
      )}
    />
  )
}
