import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Bell, CheckCheck, Check, Info } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { Pagination } from '@/shared/components/Pagination'
import { Select } from '@/shared/components/Inputs'
import { Tabs } from '@/shared/components/Tabs'
import { useListState } from '@/shared/hooks/useListState'
import { NotificationIcon } from '@/features/notifications/components/NotificationIcon'
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotificationList, useUnreadCount } from '@/features/notifications/hooks/useNotifications'
import { notificationTypes, type NotificationType } from '@/shared/constants/enums'
import { entityRoute } from '@/shared/utils/entityRoutes'
import { formatDateTime, formatRelative } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'
import type { NotificationItem } from '@/features/notifications/types'

const NotificationsPage = () => {
  const { t } = useTranslation('notifications')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const list = useListState<{ state: string; type: string }>({ sortBy: 'createdAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const state = filters.state || 'all'
  const { data, isLoading, error, refetch } = useNotificationList({ ...list.query, isRead: state === 'all' ? undefined : state === 'read', type: (filters.type || undefined) as NotificationType | undefined })
  const unread = useUnreadCount()
  const markRead = useMarkNotificationRead()
  const markAll = useMarkAllNotificationsRead()
  const open = (item: NotificationItem) => {
    if (!item.isRead) markRead.mutate(item.id)
    const route = entityRoute(item.relatedEntityType, item.relatedEntityId)
    if (route) navigate(route)
  }
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          <Button variant="outline" icon={<CheckCheck className="size-4" />} loading={markAll.isPending} disabled={(unread.data?.unreadCount ?? 0) === 0} onClick={() => markAll.mutate()}>
            {t('markAllRead')}
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Tabs
          items={[
            { key: 'all', label: t('filters.all') },
            { key: 'unread', label: t('filters.unread'), count: unread.data?.unreadCount },
            { key: 'read', label: t('filters.read') },
          ]}
          value={state}
          onChange={(key) => list.setFilter('state', key === 'all' ? undefined : key)}
          className="flex-1"
        />
        <div className="sm:w-56">
          <Select aria-label={t('filters.type')} value={filters.type ?? ''} onChange={(event) => list.setFilter('type', event.target.value)} placeholder={t('filters.type')} options={notificationTypes.map((value) => ({ value, label: te(`NotificationType.${value}`) }))} />
        </div>
      </div>
      <Card>
        {isLoading ? (
          <CardBody>
            <SkeletonLines lines={8} />
          </CardBody>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState icon={<Bell className="size-6" />} title={t('empty')} description={t('emptyHint')} />
        ) : (
          <>
            <ul className="divide-y divide-border">
              {data.items.map((item) => {
                const route = entityRoute(item.relatedEntityType, item.relatedEntityId)
                return (
                  <li key={item.id} className={cn('flex gap-3 px-4 py-4 sm:px-5', !item.isRead && 'bg-primary-soft/35')}>
                    <NotificationIcon type={item.type} />
                    <button type="button" onClick={() => open(item)} className="min-w-0 flex-1 text-start" disabled={!route && item.isRead}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn('text-sm', !item.isRead && 'font-semibold')}>{item.title}</span>
                        <Badge tone="neutral">{te(`NotificationType.${item.type}`)}</Badge>
                      </div>
                      <p className="mt-0.5 text-sm text-muted">{item.message}</p>
                      <time className="mt-1 block text-2xs text-subtle" title={formatDateTime(item.createdAt)}>
                        {formatRelative(item.createdAt)}
                      </time>
                    </button>
                    {!item.isRead && (
                      <Button size="icon-sm" variant="ghost" onClick={() => markRead.mutate(item.id)} aria-label={t('markRead')} title={t('markRead')}>
                        <Check className="size-4" />
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
            <Pagination pageNumber={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} totalPages={data.totalPages} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />
          </>
        )}
      </Card>
      <Card className="mt-6">
        <CardBody className="flex gap-3">
          <Info className="mt-0.5 size-5 shrink-0 text-info" />
          <div>
            <p className="text-sm font-semibold">{t('preferences.title')}</p>
            <p className="mt-1 text-sm text-muted">{t('preferences.text')}</p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

export default NotificationsPage
