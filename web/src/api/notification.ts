import { apiClient } from "@/lib/axios"
import type { Paginated } from "@/types/global"
import type { PaginationState } from "@tanstack/react-table"
import type { NotificationResponse } from "@/types/notification"

export interface NotificationDropdownResponse {
  unread_count: number
  groups: {
    Today: NotificationResponse[]
    Yesterday: NotificationResponse[]
    Older: NotificationResponse[]
  }
}

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (params: PaginationState) => [...notificationKeys.all, "list", params] as const,
  dropdown: () => [...notificationKeys.all, "dropdown"] as const,
}

export const getNotifications = async (
  params: PaginationState
): Promise<Paginated<NotificationResponse>> => {
  const { data } = await apiClient.get("/notifications", {
    params: {
      page: params.pageIndex + 1,
      size: params.pageSize,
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
