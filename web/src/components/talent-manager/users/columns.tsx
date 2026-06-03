import type { ColumnDef } from "@tanstack/react-table"
import {
  Profile2User,
  TickCircle,
  CloseCircle,
  More,
  Warning2,
} from "iconsax-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserAvatar } from "@/components/global/UserAvatar"
import { MOBILITY_STATUS_LABELS } from "@/types/collaborator"
import type { TalentPoolItem } from "@/types/talent-manager/talent-pool"

export function getTalentPoolColumns(
  onViewProfile: (item: TalentPoolItem) => void,
  onVerifySkills: (item: TalentPoolItem) => void,
): ColumnDef<TalentPoolItem>[] {
  return [
    {
      id: "user",
      header: () => (
        <div className="flex items-center gap-1.5">
          <Profile2User size="14" variant="Outline" color="currentColor" />
          <span>Collaborator</span>
        </div>
      ),
      cell: ({ row }) => {
        const item = row.original
        const name = [item.first_name, item.last_name].filter(Boolean).join(" ")
        return (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0">
              <UserAvatar
                imageUrl={item.image_url}
                firstName={item.first_name}
                lastName={item.last_name}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-foreground truncate text-sm leading-none font-medium">
                {name || "—"}
              </span>
              <span className="text-muted-foreground truncate text-xs leading-none">
                {item.email}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      id: "job_position",
      header: "Position",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.job_position ?? (
            <span className="italic">Unassigned</span>
          )}
        </span>
      ),
    },
    {
      id: "department",
      header: "Department",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.department ?? (
            <span className="italic">Unassigned</span>
          )}
        </span>
      ),
    },
    {
      id: "mobility_status",
      header: "Mobility",
      cell: ({ row }) => {
        const status = row.original.mobility_status
        if (!status)
          return <span className="text-muted-foreground text-sm italic">—</span>
        return (
          <span className="text-muted-foreground text-sm">
            {MOBILITY_STATUS_LABELS[
              status as keyof typeof MOBILITY_STATUS_LABELS
            ] ?? status}
          </span>
        )
      },
    },
    {
      accessorKey: "skills_count",
      header: "Skills",
      cell: ({ row }) => {
        const { skills_count, unverified_skills_count } = row.original
        return (
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground text-sm tabular-nums">
              {skills_count}
            </span>
            {unverified_skills_count > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                <Warning2 size="10" variant="Bold" color="currentColor" />
                {unverified_skills_count}
              </span>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "is_onboarded",
      header: "Status",
      cell: ({ row }) => {
        const onboarded = row.original.is_onboarded
        return (
          <div className="flex items-center gap-1.5">
            {onboarded ? (
              <TickCircle
                size="14"
                variant="Bold"
                color="currentColor"
                className="text-success"
              />
            ) : (
              <CloseCircle
                size="14"
                variant="Bold"
                color="currentColor"
                className="text-muted-foreground"
              />
            )}
            <Badge
              variant={onboarded ? "default" : "outline"}
              className="text-xs"
            >
              {onboarded ? "Active" : "Pending"}
            </Badge>
          </div>
        )
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const item = row.original
        const isTMUser = item.system_role === "TALENT_MANAGER"

        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground h-7 w-7"
                >
                  <span className="sr-only">Open menu</span>
                  <More size="16" variant="Outline" color="currentColor" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-muted-foreground px-2 py-1.5 text-[10px] font-bold tracking-widest uppercase">
                  User Actions
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => !isTMUser && onViewProfile(item)}
                  disabled={isTMUser}
                  className={`flex cursor-pointer items-center py-2 ${isTMUser ? "opacity-50" : ""}`}
                >
                  <Profile2User
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="mr-2.5"
                  />
                  <span className="text-sm font-medium">
                    {isTMUser ? "HR Account (no profile)" : "Visit Profile"}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => !isTMUser && onVerifySkills(item)}
                  disabled={isTMUser}
                  className={`flex cursor-pointer items-center py-2 ${isTMUser ? "opacity-50" : ""}`}
                >
                  <TickCircle
                    size="16"
                    variant="Outline"
                    color="currentColor"
                    className="mr-2.5"
                  />
                  <span className="text-sm font-medium">Verify Skills</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]
}
