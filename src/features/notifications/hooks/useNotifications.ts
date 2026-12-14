import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsService } from '@/features/notifications/services/notificationsService'
import type { NotificationQuery } from '@/features/notifications/types'

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (query: NotificationQuery) => ['notifications', 'list', query] as const,
  unread: ['notifications', 'unread-count'] as const,
}

export const useNotificationList = (query: NotificationQuery) =>
  useQuery({ queryKey: notificationKeys.list(query), queryFn: ({ signal }) => notificationsService.list(query, signal), placeholderData: keepPreviousData })

export const useUnreadCount = (enabled = true) =>
  useQuery({ queryKey: notificationKeys.unread, queryFn: ({ signal }) => notificationsService.unreadCount(signal), enabled, refetchInterval: 120_000, meta: { silent: true } })

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: notificationsService.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: notificationsService.markAllRead,
    onSuccess: () => {
      queryClient.setQueryData(notificationKeys.unread, { unreadCount: 0 })
      return queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    },
  })
}
