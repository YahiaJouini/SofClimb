import { useState } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { CollaboratorTiny } from "@/types/collaborator"
import { AsyncSearchSelect } from "@/components/global/AsyncSearchSelect"
import { useCollaborators } from "@/hooks/query/hr/useCollaborator"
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
      getOptionValue={(c) => c.id.toString()}
      placeholder="Search by name or email…"
      className="h-auto py-2"
      renderSelected={(c) => (
        <div className="flex items-center gap-3 text-left">
          <div className="h-8 w-8 shrink-0">
            <UserAvatar
              imageUrl={c.image_url}
              firstName={c.first_name}
              lastName={c.last_name}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-foreground truncate text-sm font-medium">
              {c.first_name} {c.last_name}
            </p>
            <p className="text-muted-foreground truncate text-xs">{c.email}</p>
          </div>
        </div>
      )}
      renderItem={(c) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 shrink-0">
            <UserAvatar
              imageUrl={c.image_url}
              firstName={c.first_name}
              lastName={c.last_name}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-foreground truncate text-sm font-medium">
                {c.first_name} {c.last_name}
              </p>
              {(c as any).mobility_status === "OPEN" && (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 shrink-0 px-1.5 py-0 text-[10px] font-semibold">
                  Open to mobility
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground truncate text-xs">
              {c.email}
              {c.current_position_title && ` · ${c.current_position_title}`}
            </p>
          </div>
        </div>
      )}
    />
  )
}
