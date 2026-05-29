import { Link } from "@tanstack/react-router"
import { Notification, MessageQuestion, Task, Book1 } from "iconsax-react"
import { ChartCard } from "@/components/global/dashboard"
import type { PendingActions } from "@/types/talent-manager/overview"

type PendingActionsCardProps = {
  data: PendingActions
}

const ACTIONS = [
  {
    key: "skill_requests" as const,
    label: "Skill Requests",
    icon: MessageQuestion,
    href: "/talent-manager/skill-requests",
  },
  {
    key: "training_verifications" as const,
    label: "Training Verifications",
    icon: Book1,
    href: "/talent-manager/training-catalog",
  },
  {
    key: "pending_applications" as const,
    label: "Applications",
    icon: Task,
    href: "/talent-manager/projects",
  },
]

export function PendingActionsCard({ data }: PendingActionsCardProps) {
  const total =
    data.skill_requests +
    data.training_verifications +
    data.pending_applications

  return (
    <ChartCard
      title="Pending Actions"
      icon={Notification}
      description={
        total > 0 ? `${total} items need your attention` : "All caught up!"
      }
    >
      <div className="flex flex-col gap-3 py-2">
        {ACTIONS.map((action) => {
          const count = data[action.key]
          const Icon = action.icon
          return (
            <Link
              key={action.key}
              to={action.href}
              className="hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2 transition-colors"
            >
              <div className="bg-primary/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md">
                <Icon
                  size={16}
                  color="currentColor"
                  className="text-primary"
                  variant="Bold"
                />
              </div>
              <div className="flex flex-1 items-center justify-between">
                <span className="text-foreground text-sm">{action.label}</span>
                <span className="bg-muted text-foreground inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold">
                  {count}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </ChartCard>
  )
}
