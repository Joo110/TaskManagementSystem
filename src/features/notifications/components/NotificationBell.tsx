import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bell, CheckCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Popover } from '@/shared/components/Popover'
import { Button } from '@/shared/components/Button'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { NotificationIcon } from '@/features/notifications/components/NotificationIcon'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotificationList, useUnreadCount } from '@/features/notifications/hooks/useNotifications'
import { entityRoute } from '@/shared/utils/entityRoutes'
import { formatNumber, formatRelative } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'
import type { NotificationItem } from '@/features/notifications/types'

const DropdownContent = ({ onNavigate }: { onNavigate: () => void }) => {
  const { t } = useTranslation('notifications')
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useNotificationList({ pageSize: 8, pageNumber: 1 })
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const open = (item: NotificationItem) => {
    if (!item.isRead) markRead.mutate(item.id)
    const route = entityRoute(item.relatedEntityType, item.relatedEntityId)
    onNavigate()
    if (route) navigate(route)
  }
  return (
    <div className="w-[min(24rem,calc(100vw-1.5rem))]">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">{t('title')}</h3>
        <Button variant="ghost" size="sm" onClick={() => markAll.mutate()} loading={markAll.isPending} icon={<CheckCheck className="size-4" />}>
          {t('markAllRead')}
        </Button>
      </div>
      <div className="scrollbar-thin max-h-[26rem] overflow-y-auto">
        {isLoading ? (
          <div className="p-4">
            <SkeletonLines lines={5} />
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.items.length === 0 ? (
          <EmptyState compact icon={<Bell className="size-5" />} title={t('empty')} description={t('emptyHint')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => open(item)} className={cn('flex w-full gap-3 px-4 py-3 text-start transition-colors hover:bg-surface-2', !item.isRead && 'bg-primary-soft/40')}>
                  <NotificationIcon type={item.type} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className={cn('text-sm', item.isRead ? 'text-foreground' : 'font-semibold text-foreground')}>{item.title}</span>
                      {!item.isRead && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label={t('unread')} />}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-2xs text-muted">{item.message}</span>
                    <span className="mt-1 block text-2xs text-subtle">{formatRelative(item.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-border p-2">
        <Link to="/notifications" onClick={onNavigate} className="block rounded-lg py-2 text-center text-sm font-medium text-primary hover:bg-surface-2">
          {t('viewAll')}
        </Link>
      </div>
    </div>
  )
}

export const NotificationBell = () => {
  const { t } = useTranslation('notifications')
  const [open, setOpen] = useState(false)
  const { data } = useUnreadCount()
  const unread = data?.unreadCount ?? 0
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="end"
      anchor={
        <Button variant="ghost" size="icon" onClick={() => setOpen((value) => !value)} aria-label={unread > 0 ? t('bellLabelUnread', { count: unread }) : t('title')} className="relative">
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="num absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[0.65rem] font-bold text-white ring-2 ring-surface dark:text-background">
              {unread > 99 ? '99+' : formatNumber(unread)}
            </span>
          )}
        </Button>
      }
    >
      {open && <DropdownContent onNavigate={() => setOpen(false)} />}
    </Popover>
  )
}
