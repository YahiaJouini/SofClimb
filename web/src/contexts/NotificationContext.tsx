import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useAuthStore } from "@/store/auth"
import { ENV } from "@/config/env"
import { notificationKeys } from "@/api/notification"
import type { NotificationResponse } from "@/types/notification"

interface NotificationContextType {
  newNotifTick: number
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
)

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { accessToken } = useAuthStore()
  const queryClient = useQueryClient()
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reconnectAttemptRef = useRef<number>(0)
  const [newNotifTick, setNewNotifTick] = useState<number>(0)

  useEffect(() => {
    // If no access token, close existing connection
    if (!accessToken) {
      if (wsRef.current) {
        wsRef.current.close()
        wsRef.current = null
      }
      return
    }

    const connect = () => {
      const token = useAuthStore.getState().accessToken
      if (!token) return

      // Clear any pending reconnect
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }

      const ws = new WebSocket(ENV.WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        reconnectAttemptRef.current = 0
        // First-frame auth: browsers cannot send Authorization on the WS upgrade.
        const fresh = useAuthStore.getState().accessToken
        if (fresh) {
          ws.send(JSON.stringify({ type: "authenticate", token: fresh }))
        }
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === "NEW_NOTIFICATION") {
            const notification: NotificationResponse = data.payload

            // 1. Increment tick so the bell icon can react with a shake animation
            setNewNotifTick((prev) => prev + 1)

            // 2. Invalidate TanStack Query cache to refresh lists/dropdowns
            queryClient.setQueryData(
              notificationKeys.dropdown(),
              (oldData: any) => {
                if (!oldData) return oldData
                const newGroups = { ...oldData.groups }
                newGroups.Today = [notification, ...(newGroups.Today || [])]
                // Ensure we don't exceed 7 items total in the dropdown UI manually
                return {
                  ...oldData,
                  unread_count: (oldData.unread_count || 0) + 1,
                  groups: newGroups,
                }
              },
            )

            // Invalidate the list queries to ensure the dedicated page is fresh
            queryClient.invalidateQueries({
              predicate: (query) =>
                query.queryKey.includes("notifications") &&
                query.queryKey.includes("list"),
            })

            // Targeted Invalidation: Example of domain-specific invalidation
            if (
              notification.type === "SUCCESS" &&
              notification.title.toLowerCase().includes("training")
            ) {
              queryClient.invalidateQueries({
                queryKey: ["training-enrollments"],
              })
            }
          }
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err)
        }
      }

      ws.onclose = (event) => {
        wsRef.current = null

        // Reconnect after exponential backoff if we still have a token and it wasn't a policy violation
        const stillAuthed = !!useAuthStore.getState().accessToken
        if (stillAuthed && event.code !== 1008 && event.code !== 1000) {
          const attempt = reconnectAttemptRef.current
          const delay = Math.min(1000 * Math.pow(2, attempt), 30000) // Max 30s

          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptRef.current += 1
            connect()
          }, delay)
        }
      }

      ws.onerror = (error) => {
        console.error("Notification WebSocket error:", error)
        ws.close()
      }
    }

    connect()

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [accessToken, queryClient])

  return (
    <NotificationContext.Provider value={{ newNotifTick }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotification = () => {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error(
      "useNotification must be used within a NotificationProvider",
    )
  }
  return context
}
