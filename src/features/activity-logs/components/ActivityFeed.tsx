import { useState } from 'react'
import { Link } from 'react-router'
import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/components/Badge'
import { Dialog } from '@/shared/components/Overlay'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { Pagination } from '@/shared/components/Pagination'
import { ActivityChanges } from '@/features/activity-logs/components/ActivityChanges'
import { entityRoute } from '@/shared/utils/entityRoutes'
import { formatDateTime, formatRelative } from '@/shared/utils/format'
import type { ActivityLog } from '@/features/activity-logs/types'
import type { PagedResult } from '@/shared/types/api'

export const actionTone = (action: string) => {
  const value = action.toLowerCase()
  if (value.includes('delete') || value.includes('reveal')) return 'danger' as const
  if (value.includes('create') || value.includes('add')) return 'success' as const
  if (value.includes('update') || value.includes('modif')) return 'info' as const
  return 'neutral' as const
}

export const ActivityDetailsDialog = ({ log, onClose }: { log: ActivityLog; onClose: () => void }) => {
  const { t } = useTranslation('activity')
  const route = entityRoute(log.entityType, log.entityId)
  return (
    <Dialog open onClose={onClose} title={t('detailsTitle')} size="lg">
      <dl className="mb-5 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-2xs text-subtle">{t('columns.user')}</dt>
          <dd>{log.employeeName ?? t('system')}</dd>
        </div>
        <div>
          <dt className="text-2xs text-subtle">{t('columns.time')}</dt>
          <dd>{formatDateTime(log.occurredAt)}</dd>
        </div>
        <div>
          <dt className="text-2xs text-subtle">{t('columns.action')}</dt>
          <dd>
            <Badge tone={actionTone(log.action)}>{log.action}</Badge>
          </dd>
        </div>
        <div>
          <dt className="text-2xs text-subtle">{t('columns.entity')}</dt>
          <dd>
            {log.entityType}
            {log.entityId && (
              <span className="ms-2 font-mono text-2xs text-muted" dir="ltr">
                {route ? (
                  <Link to={route} className="text-primary hover:underline" onClick={onClose}>
                    {log.entityId}
                  </Link>
                ) : (
                  log.entityId
                )}
              </span>
            )}
          </dd>
        </div>
        {log.ipAddress && (
          <div>
            <dt className="text-2xs text-subtle">{t('columns.ip')}</dt>
            <dd className="font-mono text-2xs" dir="ltr">
              {log.ipAddress}
            </dd>
          </div>
        )}
        {log.correlationId && (
          <div>
            <dt className="text-2xs text-subtle">{t('correlation')}</dt>
            <dd className="font-mono text-2xs break-all" dir="ltr">
              {log.correlationId}
            </dd>
          </div>
        )}
        {log.description && (
          <div className="sm:col-span-2">
            <dt className="text-2xs text-subtle">{t('columns.description')}</dt>
            <dd>{log.description}</dd>
          </div>
        )}
      </dl>
      <h3 className="mb-2 text-sm font-semibold">{t('changes')}</h3>
      <ActivityChanges oldValues={log.oldValues} newValues={log.newValues} />
    </Dialog>
  )
}

export const ActivityFeed = ({ data, isLoading, error, onRetry, onPageChange }: { data: PagedResult<ActivityLog> | undefined; isLoading: boolean; error: unknown; onRetry: () => void; onPageChange: (page: number) => void }) => {
  const { t } = useTranslation('activity')
  const [selected, setSelected] = useState<ActivityLog | null>(null)
  if (isLoading) return <SkeletonLines lines={6} />
  if (error) return <ErrorState error={error} onRetry={onRetry} compact />
  if (!data || data.items.length === 0) return <EmptyState compact icon={<History className="size-5" />} title={t('empty')} />
  return (
    <div>
      <ul className="divide-y divide-border">
        {data.items.map((log) => (
          <li key={log.id}>
            <button type="button" onClick={() => setSelected(log)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-1 py-3 text-start hover:bg-surface-2">
              <Badge tone={actionTone(log.action)}>{log.action}</Badge>
              <span className="min-w-0 flex-1 truncate text-sm">{log.description ?? `${log.entityType}`}</span>
              <span className="text-2xs text-muted">{log.employeeName ?? t('system')}</span>
              <time className="text-2xs whitespace-nowrap text-subtle" title={formatDateTime(log.occurredAt)}>
                {formatRelative(log.occurredAt)}
              </time>
            </button>
          </li>
        ))}
      </ul>
      <Pagination pageNumber={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} totalPages={data.totalPages} onPageChange={onPageChange} />
      {selected && <ActivityDetailsDialog log={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
