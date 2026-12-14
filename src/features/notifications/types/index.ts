import type { NotificationType } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface NotificationItem {
  id: string
  type: NotificationType
  title: string
  message: string
  relatedEntityType: string | null
  relatedEntityId: string | null
  isRead: boolean
  createdAt: string
  readAt: string | null
}

export interface RealtimeNotification {
  id: string
  type: NotificationType
  title: string
  message: string
  relatedEntityType: string | null
  relatedEntityId: string | null
  createdAt: string
}

export interface NotificationQuery extends PageRequest {
  isRead?: boolean
  type?: NotificationType
}
