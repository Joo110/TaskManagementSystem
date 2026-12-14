import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lock } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card } from '@/shared/components/Card'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Input } from '@/shared/components/Inputs'
import { Badge } from '@/shared/components/Badge'
import { EmployeeSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useActivityLogs } from '@/features/activity-logs/hooks/useActivityLogs'
import { ActivityDetailsDialog, actionTone } from '@/features/activity-logs/components/ActivityFeed'
import { formatDateTime, fromLocalInputValue } from '@/shared/utils/format'
import type { ActivityLog } from '@/features/activity-logs/types'

const ActivityLogsPage = () => {
  const { t } = useTranslation('activity')
  const list = useListState<{ employeeId: string; action: string; entityType: string; entityId: string; from: string; to: string }>({ sortBy: 'occurredAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const [selected, setSelected] = useState<ActivityLog | null>(null)
  const { data, isLoading, isFetching, error, refetch } = useActivityLogs({
    ...list.query,
    employeeId: filters.employeeId || undefined,
    action: filters.action || undefined,
    entityType: filters.entityType || undefined,
    entityId: filters.entityId || undefined,
    from: fromLocalInputValue(filters.from) ?? undefined,
    to: fromLocalInputValue(filters.to) ?? undefined,
  })
  const columns: Column<ActivityLog>[] = [
    { key: 'time', header: t('columns.time'), sortKey: 'occurredAt', cell: (row) => <span className="whitespace-nowrap text-muted">{formatDateTime(row.occurredAt)}</span> },
    { key: 'user', header: t('columns.user'), cell: (row) => row.employeeName ?? <span className="text-subtle">{t('system')}</span> },
    { key: 'action', header: t('columns.action'), sortKey: 'action', cell: (row) => <Badge tone={actionTone(row.action)}>{row.action}</Badge> },
    {
      key: 'entity',
      header: t('columns.entity'),
      sortKey: 'entityType',
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium">{row.entityType}</p>
          {row.entityId && (
            <p className="max-w-56 truncate font-mono text-[0.68rem] text-subtle" dir="ltr">
              {row.entityId}
            </p>
          )}
        </div>
      ),
    },
    { key: 'description', header: t('columns.description'), cell: (row) => <span className="line-clamp-2 max-w-md text-muted">{row.description ?? '—'}</span>, hideBelow: 'lg' },
    { key: 'ip', header: t('columns.ip'), cell: (row) => <span className="font-mono text-2xs text-subtle" dir="ltr">{row.ipAddress ?? '—'}</span>, hideBelow: 'xl' },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} meta={<Badge icon={<Lock className="size-3" />}>{t('readOnly')}</Badge>} />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <EmployeeSelect value={filters.employeeId || null} onChange={(value) => list.setFilter('employeeId', value ?? undefined)} placeholder={t('filters.employee')} />
              <Input value={filters.action ?? ''} onChange={(event) => list.setFilter('action', event.target.value)} placeholder={t('filters.action')} aria-label={t('filters.action')} dir="ltr" />
              <Input value={filters.entityType ?? ''} onChange={(event) => list.setFilter('entityType', event.target.value)} placeholder={t('filters.entityType')} aria-label={t('filters.entityType')} dir="ltr" />
              <Input type="datetime-local" value={filters.from ?? ''} onChange={(event) => list.setFilter('from', event.target.value)} aria-label={t('common:filters.from')} />
              <Input type="datetime-local" value={filters.to ?? ''} onChange={(event) => list.setFilter('to', event.target.value)} aria-label={t('common:filters.to')} />
            </>
          }
        />
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(row) => row.id}
          loading={isLoading || isFetching}
          error={error}
          onRetry={() => void refetch()}
          sortBy={list.state.sortBy}
          sortDirection={list.state.sortDirection}
          onSort={list.setSort}
          onRowClick={setSelected}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          mobileCard={(row) => (
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={actionTone(row.action)}>{row.action}</Badge>
                <span className="text-2xs text-subtle">{formatDateTime(row.occurredAt)}</span>
              </div>
              <p className="mt-1.5 text-sm font-medium">{row.entityType}</p>
              <p className="text-2xs text-muted">{row.employeeName ?? t('system')}</p>
            </div>
          )}
        />
      </Card>
      {selected && <ActivityDetailsDialog log={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

export default ActivityLogsPage
