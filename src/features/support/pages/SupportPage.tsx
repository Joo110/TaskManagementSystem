import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Inbox, LifeBuoy, Plus, ShieldAlert, Wrench } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { StatCard } from '@/shared/components/StatCard'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { Tabs } from '@/shared/components/Tabs'
import { useListState } from '@/shared/hooks/useListState'
import { useTicketList } from '@/features/support/hooks/useSupport'
import { SlaIndicator } from '@/features/support/components/SlaIndicator'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { priorities, ticketCategories, ticketStatuses, type Priority, type TicketCategory, type TicketStatus } from '@/shared/constants/enums'
import type { TicketListItem, TicketQuery } from '@/features/support/types'
import { formatDateTime, formatNumber } from '@/shared/utils/format'

const SupportPage = () => {
  const { t } = useTranslation('support')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const { can } = usePermissions()
  const user = useCurrentUser()
  const isStaff = can(Permissions.Support.View) || can(Permissions.Support.Manage)
  const list = useListState<{ scope: string; status: string; category: string; priority: string }>({ sortBy: 'createdAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const scope = filters.scope || 'open'
  const scopeQuery: TicketQuery =
    scope === 'mine' ? { onlyMine: true } : scope === 'assigned' ? { assignedTechnicianId: user?.employeeId ?? undefined, onlyOpen: true } : scope === 'breached' ? { isSlaBreached: true, onlyOpen: true } : scope === 'open' ? { onlyOpen: true } : {}
  const { data, isLoading, isFetching, error, refetch } = useTicketList({
    ...list.query,
    ...scopeQuery,
    status: (filters.status || undefined) as TicketStatus | undefined,
    category: (filters.category || undefined) as TicketCategory | undefined,
    priority: (filters.priority || undefined) as Priority | undefined,
  })
  const counter = { pageNumber: 1, pageSize: 1 }
  const openCount = useTicketList({ ...counter, onlyOpen: true })
  const breachedCount = useTicketList({ ...counter, onlyOpen: true, isSlaBreached: true })
  const assignedCount = useTicketList({ ...counter, onlyOpen: true, assignedTechnicianId: user?.employeeId ?? undefined }, isStaff && Boolean(user?.employeeId))
  const resolvedCount = useTicketList({ ...counter, status: 'Resolved' })
  const scopes = [
    { key: 'open', label: t('scopes.open') },
    { key: 'mine', label: t('scopes.mine') },
    { key: 'assigned', label: t('scopes.assigned'), hidden: !isStaff },
    { key: 'breached', label: t('scopes.breached') },
    { key: 'all', label: t('scopes.all') },
  ]
  const columns: Column<TicketListItem>[] = [
    { key: 'ticket', header: t('fields.ticket'), sortKey: 'ticketNumber', cell: (row) => <div className="min-w-0 max-w-md"><p className="font-mono text-2xs font-semibold text-primary" dir="ltr">{row.ticketNumber}</p><p className="truncate font-medium">{row.title}</p></div> },
    { key: 'category', header: t('fields.category'), cell: (row) => te(`TicketCategory.${row.category}`), hideBelow: 'lg' },
    { key: 'priority', header: t('fields.priority'), sortKey: 'priority', cell: (row) => <StatusBadge type="Priority" value={row.priority} dot={false} /> },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <StatusBadge type="TicketStatus" value={row.status} /> },
    { key: 'technician', header: t('fields.technician'), cell: (row) => (row.assignedTechnicianName ? <AvatarWithName name={row.assignedTechnicianName} size="xs" /> : <span className="text-subtle">{t('common:states.unassigned')}</span>), hideBelow: 'md' },
    { key: 'sla', header: t('fields.sla'), sortKey: 'resolutionDueAt', cell: (row) => <SlaIndicator ticket={row} /> },
    { key: 'created', header: t('fields.createdAt'), sortKey: 'createdAt', cell: (row) => <span className="text-muted">{formatDateTime(row.createdAt)}</span>, hideBelow: 'xl' },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={can(Permissions.Support.Create) && <ButtonLink to="/support/new" icon={<Plus className="size-4" />}>{t('create')}</ButtonLink>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('stats.open')} value={formatNumber(openCount.data?.totalCount)} icon={<Inbox className="size-5" />} loading={openCount.isLoading} />
        <StatCard label={t('stats.breached')} value={formatNumber(breachedCount.data?.totalCount)} icon={<ShieldAlert className="size-5" />} tone={breachedCount.data && breachedCount.data.totalCount > 0 ? 'danger' : 'neutral'} loading={breachedCount.isLoading} />
        {isStaff ? (
          <StatCard label={t('stats.assigned')} value={formatNumber(assignedCount.data?.totalCount)} icon={<Wrench className="size-5" />} tone="info" loading={assignedCount.isLoading} />
        ) : (
          <StatCard label={t('stats.visible')} value={formatNumber(data?.totalCount)} icon={<LifeBuoy className="size-5" />} tone="info" loading={isLoading} />
        )}
        <StatCard label={t('stats.resolved')} value={formatNumber(resolvedCount.data?.totalCount)} icon={<CheckCircle2 className="size-5" />} tone="success" loading={resolvedCount.isLoading} />
      </div>
      <Tabs items={scopes} value={scope} onChange={(key) => list.setFilter('scope', key === 'open' ? undefined : key)} className="mb-4" />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={[filters.status, filters.category, filters.priority].filter(Boolean).length}
          onReset={() => list.setFilters({ status: undefined, category: undefined, priority: undefined })}
          filters={
            <>
              <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={ticketStatuses.map((value) => ({ value, label: te(`TicketStatus.${value}`) }))} />
              <Select aria-label={t('fields.category')} value={filters.category ?? ''} onChange={(event) => list.setFilter('category', event.target.value)} placeholder={t('filters.anyCategory')} options={ticketCategories.map((value) => ({ value, label: te(`TicketCategory.${value}`) }))} />
              <Select aria-label={t('fields.priority')} value={filters.priority ?? ''} onChange={(event) => list.setFilter('priority', event.target.value)} placeholder={t('filters.anyPriority')} options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} />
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
          onRowClick={(row) => navigate(`/support/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          empty={<EmptyState icon={<LifeBuoy className="size-6" />} title={t('empty')} description={t('emptyHint')} />}
          mobileCard={(row) => (
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-2xs font-semibold text-primary" dir="ltr">{row.ticketNumber}</span>
                <StatusBadge type="TicketStatus" value={row.status} />
              </div>
              <p className="mt-1 font-medium">{row.title}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge type="Priority" value={row.priority} dot={false} />
                <SlaIndicator ticket={row} />
              </div>
            </div>
          )}
        />
      </Card>
    </div>
  )
}

export default SupportPage
