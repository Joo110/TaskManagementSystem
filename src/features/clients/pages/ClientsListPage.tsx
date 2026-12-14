import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Briefcase, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Avatar } from '@/shared/components/Avatar'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Checkbox, Input, Select } from '@/shared/components/Inputs'
import { useListState } from '@/shared/hooks/useListState'
import { useClientList } from '@/features/clients/hooks/useClients'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { clientStatuses, type ClientStatus } from '@/shared/constants/enums'
import { formatDate, formatNumber } from '@/shared/utils/format'
import type { ClientListItem } from '@/features/clients/types'

const ClientsListPage = () => {
  const { t } = useTranslation('clients')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const canManage = useCan(Permissions.Clients.Manage)
  const list = useListState<{ status: string; industry: string; archived: string }>({ sortBy: 'companyName' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useClientList({
    ...list.query,
    status: (filters.status || undefined) as ClientStatus | undefined,
    industry: filters.industry || undefined,
    includeArchived: filters.archived === 'true',
  })
  const columns: Column<ClientListItem>[] = [
    {
      key: 'company',
      header: t('fields.companyName'),
      sortKey: 'companyName',
      cell: (row) => (
        <span className="flex items-center gap-3">
          <Avatar name={row.companyName} size="sm" className="rounded-lg" />
          <span className="min-w-0">
            <span className="block truncate font-medium">{row.companyName}</span>
            {row.contactPerson && <span className="block truncate text-2xs text-muted">{row.contactPerson}</span>}
          </span>
        </span>
      ),
    },
    { key: 'industry', header: t('fields.industry'), sortKey: 'industry', cell: (row) => row.industry ?? '—', hideBelow: 'md' },
    {
      key: 'contact',
      header: t('fields.contact'),
      cell: (row) => (
        <div className="text-2xs text-muted" dir="ltr">
          {row.email && <p>{row.email}</p>}
          {row.phone && <p>{row.phone}</p>}
          {!row.email && !row.phone && '—'}
        </div>
      ),
      hideBelow: 'lg',
    },
    { key: 'projects', header: t('fields.activeProjects'), cell: (row) => <span className="num">{formatNumber(row.activeProjectCount)}</span> },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => (row.isArchived ? <Badge>{t('common:states.archived')}</Badge> : <StatusBadge type="ClientStatus" value={row.status} />) },
    { key: 'created', header: t('common:fields.createdAt'), sortKey: 'createdAt', cell: (row) => formatDate(row.createdAt), hideBelow: 'xl' },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={canManage && <ButtonLink to="/clients/new" icon={<Plus className="size-4" />}>{t('create')}</ButtonLink>} />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={clientStatuses.filter((value) => value !== 'Archived').map((value) => ({ value, label: te(`ClientStatus.${value}`) }))} />
              <Input value={filters.industry ?? ''} onChange={(event) => list.setFilter('industry', event.target.value)} placeholder={t('fields.industry')} aria-label={t('fields.industry')} />
              <div className="flex h-10 items-center">
                <Checkbox id="include-archived" checked={filters.archived === 'true'} onChange={(event) => list.setFilter('archived', event.target.checked ? 'true' : undefined)} label={t('includeArchived')} />
              </div>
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
          onRowClick={(row) => navigate(`/clients/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          rowClassName={(row) => (row.isArchived ? 'opacity-60' : undefined)}
          empty={<EmptyState icon={<Briefcase className="size-6" />} title={t('empty')} description={t('emptyHint')} />}
          mobileCard={(row) => (
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-3">
                <Avatar name={row.companyName} size="md" className="rounded-lg" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{row.companyName}</span>
                  <span className="block truncate text-2xs text-muted">{row.industry ?? row.contactPerson ?? ''}</span>
                </span>
              </span>
              <StatusBadge type="ClientStatus" value={row.status} />
            </div>
          )}
        />
      </Card>
    </div>
  )
}

export default ClientsListPage
