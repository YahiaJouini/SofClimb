import { useQuery } from "@tanstack/react-query"
import { notificationKeys, getNotifications, getDropdownNotifications } from "@/api/notification"
import type { PaginationState } from "@tanstack/react-table"

export const useNotifications = (params: PaginationState) => {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => getNotifications(params),
  })
}

export const useDropdownNotifications = () => {
  return useQuery({
    queryKey: notificationKeys.dropdown(),
    queryFn: getDropdownNotifications,
  })
}
