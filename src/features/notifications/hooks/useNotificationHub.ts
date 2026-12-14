import { useEffect } from 'react'
import { HubConnectionBuilder, HubConnectionState, LogLevel, type HubConnection } from '@microsoft/signalr'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { create } from 'zustand'
import { hubUrl } from '@/app/config/env'
import { session } from '@/shared/services/session'
import { toast } from '@/shared/services/toast'
import { entityRoute } from '@/shared/utils/entityRoutes'
import { notificationKeys } from '@/features/notifications/hooks/useNotifications'
import type { RealtimeNotification } from '@/features/notifications/types'

export type HubStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

export const useHubStatus = create<{ status: HubStatus; set: (status: HubStatus) => void }>((set) => ({
  status: 'disconnected',
  set: (status) => set({ status }),
}))

const relatedQueryRoots: Record<string, string[]> = {
  WorkTask: ['tasks'],
  Project: ['projects'],
  Meeting: ['meetings'],
  SupportTicket: ['support'],
  LeaveRequest: ['leave-requests'],
  Timesheet: ['timesheets'],
}

export const useNotificationHub = (enabled: boolean) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { t } = useTranslation('notifications')
  const setStatus = useHubStatus((state) => state.set)

  useEffect(() => {
    if (!enabled) return
    let disposed = false
    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl(hubUrl, { accessTokenFactory: async () => (await session.getValidAccessToken()) ?? '' })
      .withAutomaticReconnect({ nextRetryDelayInMilliseconds: (context) => Math.min(30_000, 1000 * 2 ** Math.min(context.previousRetryCount, 5)) })
      .configureLogging(LogLevel.None)
      .build()

    connection.on('notification', (notification: RealtimeNotification) => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all })
      const roots = notification.relatedEntityType ? relatedQueryRoots[notification.relatedEntityType] : undefined
      roots?.forEach((root) => void queryClient.invalidateQueries({ queryKey: [root] }))
      const route = entityRoute(notification.relatedEntityType, notification.relatedEntityId)
      toast.info(notification.title, notification.message, route ? { label: t('open'), onClick: () => navigate(route) } : undefined)
    })

    connection.on('unreadCount', (payload: { unreadCount: number }) => {
      queryClient.setQueryData(notificationKeys.unread, { unreadCount: payload.unreadCount })
    })

    connection.onreconnecting(() => setStatus('reconnecting'))
    connection.onreconnected(() => {
      setStatus('connected')
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    })
    connection.onclose(() => {
      if (!disposed) setStatus('disconnected')
    })

    let retryHandle: number | undefined
    const start = async (attempt = 0) => {
      if (disposed) return
      setStatus('connecting')
      try {
        await connection.start()
        if (disposed) {
          await connection.stop()
          return
        }
        setStatus('connected')
      } catch {
        if (disposed) return
        setStatus('disconnected')
        retryHandle = window.setTimeout(() => void start(attempt + 1), Math.min(60_000, 2000 * 2 ** Math.min(attempt, 5)))
      }
    }
    void start()

    return () => {
      disposed = true
      window.clearTimeout(retryHandle)
      connection.off('notification')
      connection.off('unreadCount')
      if (connection.state !== HubConnectionState.Disconnected) void connection.stop()
      setStatus('disconnected')
    }
  }, [enabled, queryClient, navigate, setStatus, t])
}
