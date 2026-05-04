import { Bell } from "lucide-react"

import { Button } from "@/components/ui/button"
import { AnimatedDropdown } from "@/components/global/AnimatedDropdown"

export function NotificationsDropdown() {
  const unreadCount = 3 // Fake number for now

  return (
    <AnimatedDropdown
      className="w-80"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-full pointer-events-none"
        >
          <Bell className="h-[1.2rem] w-[1.2rem]" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground transform translate-x-1/4 -translate-y-1/4">
              {unreadCount}
            </span>
          )}
        </Button>
      }
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
        <h3 className="text-sm font-semibold">Notifications</h3>
        <span className="cursor-pointer text-xs font-medium text-primary hover:underline">
          Mark all as read
        </span>
      </div>
      <div className="flex max-h-[300px] flex-col overflow-y-auto">
        {/* Fake Notifications */}
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex cursor-pointer items-start gap-4 border-b border-border/50 px-4 py-3 transition-colors hover:bg-muted/50"
          >
            <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium leading-none">
                New Project Assigned
              </p>
              <p className="line-clamp-2 text-xs text-muted-foreground">
                You have been assigned to an exciting new project in your scope.
              </p>
              <span className="mt-1 text-[10px] text-muted-foreground">
                {i} hour{i > 1 ? "s" : ""} ago
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border p-2">
        <Button variant="ghost" className="h-8 w-full justify-center text-xs">
          View all notifications
        </Button>
      </div>
    </AnimatedDropdown>
  )
}
