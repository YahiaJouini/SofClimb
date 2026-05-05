import { useMutation, useQueryClient } from "@tanstack/react-query"
import { markAsRead, markAllAsRead, notificationKeys } from "@/api/notification"

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      // We invalidate all notifications instead of just one for simplicity,
      // or we could optimistically update. Given the constraints, invalidate is safe here
      // unless we want to do optimistic update. Let's just invalidate all.
      queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    },
  })
}

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    },
  })
}
