import { Badge } from "@/components/ui/badge"
import type { MarketplaceRole } from "@/types/collaborator/project"
import { TickCircle } from "iconsax-react"

type Props = {
  roles: MarketplaceRole[]
}

function matchPercent(role: MarketplaceRole) {
  return role.skills.length > 0
    ? Math.round((role.match_count / role.skills.length) * 100)
    : 0
}

const indicatorColor = (pct: number) =>
  pct === 100
    ? "bg-green-500"
    : pct >= 50
      ? "bg-amber-500"
      : "bg-muted-foreground/40"

const textColor = (pct: number) =>
  pct === 100
    ? "text-green-600 dark:text-green-400"
    : pct >= 50
      ? "text-amber-600 dark:text-amber-400"
      : "text-muted-foreground"

function RoleRow({ role }: { role: MarketplaceRole }) {
  const pct = matchPercent(role)

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3">
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
        {role.title}
      </span>

      {role.has_applied && (
        <Badge
          variant="secondary"
          className="flex shrink-0 items-center gap-1 text-[10px]"
        >
          <TickCircle size={10} variant="Bold" color="currentColor" />
          Applied
        </Badge>
      )}

      <div className="flex w-28 shrink-0 items-center gap-2">
        <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
          <div
            className={`h-full transition-all ${indicatorColor(pct)}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={`w-8 text-right text-xs font-semibold tabular-nums ${textColor(pct)}`}>
          {pct}%
        </span>
      </div>
    </div>
  )
}

export function RoleSummaryList({ roles }: Props) {
  if (roles.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      {roles.map((role) => (
        <RoleRow key={role.id} role={role} />
      ))}
    </div>
  )
}
