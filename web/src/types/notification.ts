export type NotificationType =
  | "INFO"
  | "SUCCESS"
  | "WARNING"
  | "ERROR"
  | "ACTION_REQUIRED"

export interface NotificationResponse {
  id: number
  user_id: string
  title: string
  message: string
  type: NotificationType
  is_read: boolean
  reference_url: string | null
  created_at: string
}
