import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import {
  Notification as NotificationIcon,
  InfoCircle,
  TickCircle,
  Warning2,
  Danger,
  Setting4,
} from "iconsax-react"
import { formatDistanceToNow } from "date-fns"

import { Button } from "@/components/ui/button"
import { AnimatedDropdown } from "@/components/global/AnimatedDropdown"
import { useDropdownNotifications } from "@/hooks/query/useNotification"
import {
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/mutations/useNotificationMutations"
import { useNotification } from "@/contexts/NotificationContext"
import type {
  NotificationResponse,
  NotificationType,
} from "@/types/notification"

const getIconForType = (type: NotificationType) => {
  switch (type) {
    case "SUCCESS":
      return (
        <TickCircle
          size="18"
          color="currentColor"
          className="text-emerald-500"
        />
      )
    case "WARNING":
      return (
        <Warning2 size="18" color="currentColor" className="text-amber-500" />
      )
    case "ERROR":
      return (
        <Danger size="18" color="currentColor" className="text-destructive" />
      )
    case "ACTION_REQUIRED":
      return (
        <Setting4 size="18" color="currentColor" className="text-primary" />
      )
    case "INFO":
    default:
      return (
        <InfoCircle size="18" color="currentColor" className="text-blue-500" />
      )
  }
}

export function NotificationsDropdown() {
  const navigate = useNavigate()
  const { newNotifTick } = useNotification()
  const [isBellShaking, setIsBellShaking] = useState(false)

  // Fetch from the decoupled specific dropdown endpoint
  const { data, isLoading } = useDropdownNotifications()
  const markAsReadMutation = useMarkNotificationRead()
  const markAllAsReadMutation = useMarkAllNotificationsRead()

  useEffect(() => {
    if (newNotifTick === 0) return
    setIsBellShaking(true)
    const timer = setTimeout(() => setIsBellShaking(false), 600)
    return () => clearTimeout(timer)
  }, [newNotifTick])

  const unreadCount = data?.unread_count || 0
  const groups = data?.groups || { Today: [], Yesterday: [], Older: [] }

  const handleNotificationClick = async (
    notification: NotificationResponse,
    closeDropdown: () => void,
  ) => {
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id)
    }
    if (notification.reference_url) {
      navigate({ to: notification.reference_url })
    }
    closeDropdown()
  }

  // Count if there are any notifications in groups
  const hasNotifications = Object.values(groups).some(
    (group) => group.length > 0,
  )

  return (
    <AnimatedDropdown
      className="z-[100] w-[340px]" // High z-index per directive
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="pointer-events-none relative h-9 w-9 rounded-full"
        >
          <NotificationIcon
            size="20"
            color="currentColor"
            className={isBellShaking ? "bell-shake" : ""}
          />
          {unreadCount > 0 && (
            <span className="bg-primary text-primary-foreground absolute top-1.5 right-1.5 flex h-4 w-4 translate-x-1/4 -translate-y-1/4 transform items-center justify-center rounded-full text-[9px] font-bold">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      }
    >
      {(close) => (
        <>
          <div className="border-border bg-muted/30 flex items-center justify-between border-b px-4 py-3">
            <h3 className="text-sm font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllAsReadMutation.mutate()}
                className="text-primary cursor-pointer text-xs font-medium hover:underline disabled:opacity-50"
                disabled={markAllAsReadMutation.isPending}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="flex max-h-[400px] flex-col overflow-y-auto">
            {isLoading ? (
              <div className="text-muted-foreground p-4 text-center text-sm">
                Loading...
              </div>
            ) : !hasNotifications ? (
              <div className="text-muted-foreground p-8 text-center text-sm">
                No notifications yet.
              </div>
            ) : (
              Object.entries(groups).map(([groupName, items]) => {
                if (items.length === 0) return null
                return (
                  <div key={groupName}>
                    <div className="bg-muted/30 text-muted-foreground px-4 py-1 text-xs font-semibold">
                      {groupName}
                    </div>
                    {items.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() =>
                          handleNotificationClick(notification, close)
                        }
                        className={`border-border/50 hover:bg-muted/50 flex cursor-pointer items-start gap-3 border-b px-4 py-3 transition-colors ${
                          !notification.is_read ? "bg-primary/5" : ""
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {getIconForType(notification.type)}
                        </div>
                        <div className="flex flex-col gap-1 overflow-hidden">
                          <p
                            className={`text-sm leading-tight font-medium ${!notification.is_read ? "text-foreground" : "text-muted-foreground"}`}
                          >
                            {notification.title}
                          </p>
                          <p className="text-muted-foreground line-clamp-2 text-xs">
                            {notification.message}
                          </p>
                          <span className="text-muted-foreground mt-1 text-[10px]">
                            {formatDistanceToNow(
                              new Date(notification.created_at),
                              { addSuffix: true },
                            )}
                          </span>
                        </div>
                        {!notification.is_read && (
                          <div className="bg-primary mt-2 ml-auto h-2 w-2 shrink-0 rounded-full" />
                        )}
                      </div>
                    ))}
                  </div>
                )
              })
            )}
          </div>

          <div className="border-border border-t p-2">
            <Button
              variant="ghost"
              className="h-8 w-full justify-center text-xs"
              onClick={() => {
                navigate({
                  to: "/notifications",
                  search: { page: 1, size: 10, tab: "all" },
                })
                close()
              }}
            >
              View all notifications
            </Button>
          </div>
        </>
      )}
    </AnimatedDropdown>
  )
}
