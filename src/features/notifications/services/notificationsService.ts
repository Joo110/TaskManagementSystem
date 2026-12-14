import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { NotificationItem, NotificationQuery } from '@/features/notifications/types'

export const notificationsService = {
  list: (query: NotificationQuery, signal?: AbortSignal) => http.get<PagedResult<NotificationItem>>('/api/notifications', { ...query }, signal),
  unreadCount: (signal?: AbortSignal) => http.get<{ unreadCount: number }>('/api/notifications/unread-count', undefined, signal),
  markRead: (id: string) => http.post(`/api/notifications/${id}/read`),
  markAllRead: () => http.post<number>('/api/notifications/read-all'),
}
