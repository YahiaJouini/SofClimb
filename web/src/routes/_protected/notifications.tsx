import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { format } from "date-fns"
import {
  Notification as NotificationIcon,
  InfoCircle,
  TickCircle,
  Warning2,
  Danger,
  Setting4,
} from "iconsax-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useNotifications } from "@/hooks/query/useNotification"
import {
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/mutations/useNotificationMutations"
import Pagination from "@/components/global/Pagination"
import type { NotificationType } from "@/types/notification"

export const Route = createFileRoute("/_protected/notifications")({
  staticData: { title: "Notifications" },
  component: NotificationsPage,
})

const getIconForType = (type: NotificationType) => {
  switch (type) {
    case "SUCCESS":
      return (
        <TickCircle
          size="20"
          color="currentColor"
          className="text-emerald-500"
        />
      )
    case "WARNING":
      return (
        <Warning2 size="20" color="currentColor" className="text-amber-500" />
      )
    case "ERROR":
      return (
        <Danger size="20" color="currentColor" className="text-destructive" />
      )
    case "ACTION_REQUIRED":
      return (
        <Setting4 size="20" color="currentColor" className="text-primary" />
      )
    case "INFO":
    default:
      return (
        <InfoCircle size="20" color="currentColor" className="text-blue-500" />
      )
  }
}

function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all")
  const [page, setPage] = useState({ pageIndex: 0, pageSize: 20 })

  const { data, isLoading } = useNotifications(page)
  const markAsReadMutation = useMarkNotificationRead()
  const markAllAsReadMutation = useMarkAllNotificationsRead()

  // For frontend filtering of unread if the backend doesn't support an unread filter yet
  // We'll just filter what we get back from the page. In a real app, the API should take a filter param.
  // Assuming the API gives everything paginated.
  const filteredNotifications = (data?.items ?? []).filter((n) =>
    activeTab === "unread" ? !n.is_read : true,
  )

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Notifications History
          </h2>
          <p className="text-muted-foreground">
            Manage your alerts and updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
          >
            Mark all as read
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val as "all" | "unread")
          setPage({ pageIndex: 0, pageSize: 20 }) // Reset page on tab change
        }}
        className="w-full space-y-4"
      >
        <TabsList>
          <TabsTrigger value="all">All Notifications</TabsTrigger>
          <TabsTrigger value="unread">Unread Only</TabsTrigger>
        </TabsList>

        <div className="bg-card min-h-content-area flex flex-col rounded-lg border">
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <span className="text-muted-foreground">
                Loading notifications...
              </span>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-16 text-center">
              <NotificationIcon
                size="48"
                className="text-muted-foreground/30 mb-4"
              />
              <h3 className="text-lg font-medium">No notifications</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                You're all caught up! There are no{" "}
                {activeTab === "unread" ? "unread " : ""}notifications to show.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-border flex flex-col divide-y">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`hover:bg-muted/30 flex items-start gap-4 p-4 transition-colors ${
                      !notification.is_read ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className="mt-1 shrink-0">
                      {getIconForType(notification.type)}
                    </div>

                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <h4
                          className={`text-sm font-semibold ${!notification.is_read ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {notification.title}
                        </h4>
                        <span className="text-muted-foreground text-xs whitespace-nowrap">
                          {format(
                            new Date(notification.created_at),
                            "MMM d, yyyy 'at' h:mm a",
                          )}
                        </span>
                      </div>

                      <p className="text-muted-foreground text-sm">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center gap-4">
                        {notification.reference_url && (
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-xs"
                            asChild
                          >
                            <a href={notification.reference_url}>
                              View Details
                            </a>
                          </Button>
                        )}

                        {!notification.is_read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-primary h-auto p-0 text-xs"
                            onClick={() =>
                              markAsReadMutation.mutate(notification.id)
                            }
                            disabled={markAsReadMutation.isPending}
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {data && data.pages > 1 && activeTab === "all" && (
                <div className="mt-auto border-t p-4">
                  <Pagination
                    pages={data.pages}
                    page={page.pageIndex + 1}
                    hasNextPage={page.pageIndex + 1 < data.pages}
                    hasPrevPage={page.pageIndex > 0}
                    onPageChange={(newPage) =>
                      setPage((prev) => ({ ...prev, pageIndex: newPage - 1 }))
                    }
                  />
                </div>
              )}
            </>
          )}
        </div>
      </Tabs>
    </div>
  )
}
