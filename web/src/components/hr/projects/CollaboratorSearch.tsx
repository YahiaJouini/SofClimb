import { useState, useEffect, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import { Search, X } from "lucide-react"
import { searchCollaborators } from "@/api/hr/project"
import { UserAvatar } from "@/components/global/UserAvatar"
import type { CollaboratorTiny } from "@/types/collaborator"

type CollaboratorSearchProps = {
  onSelect: (collaborator: CollaboratorTiny) => void
  selectedCollaborator?: CollaboratorTiny | null
  onClear?: () => void
  placeholder?: string
  disabled?: boolean
}

export function CollaboratorSearch({
  onSelect,
  selectedCollaborator,
  onClear,
  placeholder = "Search by name or email…",
  disabled,
}: CollaboratorSearchProps) {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const { data, isLoading } = useQuery({
    queryKey: ["collaborator-search", debouncedQuery],
    queryFn: () => searchCollaborators({ q: debouncedQuery, size: 8 }),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
  })

  const handleSelect = (collab: CollaboratorTiny) => {
    onSelect(collab)
    setQuery("")
    setIsOpen(false)
  }

  if (selectedCollaborator) {
    return (
      <div className="bg-muted flex items-center gap-3 rounded-lg border px-3 py-2.5">
        <div className="h-8 w-8">
          <UserAvatar
            imageUrl={selectedCollaborator.image_url}
            firstName={selectedCollaborator.first_name}
            lastName={selectedCollaborator.last_name}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-sm font-medium">
            {selectedCollaborator.first_name} {selectedCollaborator.last_name}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {selectedCollaborator.email}
          </p>
        </div>
        {onClear && !disabled && (
          <button
            type="button"
            onClick={onClear}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="bg-input text-foreground w-full rounded-md py-2.5 pr-3 pl-9 text-sm transition-all outline-none placeholder:text-sm disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {isOpen && debouncedQuery.length >= 2 && (
        <div className="bg-popover border-border absolute top-full z-50 mt-1 w-full overflow-hidden rounded-lg border shadow-lg">
          {isLoading ? (
            <div className="text-muted-foreground p-4 text-center text-sm">
              Searching…
            </div>
          ) : data?.items.length === 0 ? (
            <div className="text-muted-foreground p-4 text-center text-sm">
              No collaborators found
            </div>
          ) : (
            <ul className="max-h-60 overflow-y-auto py-1">
              {data?.items.map((collab) => (
                <li key={collab.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(collab)}
                    className="hover:bg-accent flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors"
                  >
                    <div className="h-8 w-8">
                      <UserAvatar
                        imageUrl={collab.image_url}
                        firstName={collab.first_name}
                        lastName={collab.last_name}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-foreground truncate text-sm font-medium">
                        {collab.first_name} {collab.last_name}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {collab.email}
                        {collab.current_position_title &&
                          ` · ${collab.current_position_title}`}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
