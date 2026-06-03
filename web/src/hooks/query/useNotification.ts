import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { notificationKeys, getNotifications, getDropdownNotifications } from "@/api/notification"
import type { NotificationParams } from "@/api/notification"

export const useNotifications = (params: NotificationParams) => {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => getNotifications(params),
    placeholderData: keepPreviousData,
  })
}

export const useDropdownNotifications = () => {
  return useQuery({
    queryKey: notificationKeys.dropdown(),
    queryFn: getDropdownNotifications,
  })
}
