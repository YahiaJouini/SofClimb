import { apiClient } from "@/lib/axios"
import type { Paginated, PaginationParams } from "@/types/global"
import type { NotificationResponse } from "@/types/notification"

export interface NotificationDropdownResponse {
  unread_count: number
  groups: {
    Today: NotificationResponse[]
    Yesterday: NotificationResponse[]
    Older: NotificationResponse[]
  }
}

export type NotificationParams = PaginationParams & {
  tab?: "all" | "unread"
}

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (params?: unknown) => [...notificationKeys.all, "list", params] as const,
  dropdown: () => [...notificationKeys.all, "dropdown"] as const,
}

export const getNotifications = async (
  params: NotificationParams,
): Promise<Paginated<NotificationResponse>> => {
  const { data } = await apiClient.get("/notifications", {
    params: {
      page: params.page,
      size: params.size,
      is_read: params.tab === "unread" ? false : undefined,
    },
  })
  return data.data
}

export const getDropdownNotifications = async (): Promise<NotificationDropdownResponse> => {
  const { data } = await apiClient.get("/notifications/dropdown")
  return data.data
}

export const markAsRead = async (id: number): Promise<boolean> => {
  const { data } = await apiClient.patch(`/notifications/${id}/read`)
  return data.data
}

export const markAllAsRead = async (): Promise<number> => {
  const { data } = await apiClient.patch("/notifications/read-all")
  return data.data
}
