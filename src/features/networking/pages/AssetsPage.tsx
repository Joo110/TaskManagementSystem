import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Network, Plus, ShieldAlert, Wrench } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { StatCard } from '@/shared/components/StatCard'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Checkbox, Input, Select } from '@/shared/components/Inputs'
import { useListState } from '@/shared/hooks/useListState'
import { useAssetList } from '@/features/networking/hooks/useAssets'
import { AssetTypeIcon } from '@/features/networking/components/AssetTypeIcon'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { assetStatuses, assetTypes, type AssetStatus, type AssetType } from '@/shared/constants/enums'
import type { AssetListItem } from '@/features/networking/types'
import { formatDate, formatNumber } from '@/shared/utils/format'

const AssetsPage = () => {
  const { t } = useTranslation('assets')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const { can } = usePermissions()
  const list = useListState<{ type: string; status: string; location: string; warranty: string }>({ sortBy: 'name' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useAssetList({
    ...list.query,
    type: (filters.type || undefined) as AssetType | undefined,
    status: (filters.status || undefined) as AssetStatus | undefined,
    location: filters.location || undefined,
    warrantyExpiringWithin90Days: filters.warranty === 'true' || undefined,
  })
  const counter = { pageNumber: 1, pageSize: 1 }
  const total = useAssetList(counter)
  const inUse = useAssetList({ ...counter, status: 'InUse' })
  const maintenance = useAssetList({ ...counter, status: 'UnderMaintenance' })
  const expiring = useAssetList({ ...counter, warrantyExpiringWithin90Days: true })
  const columns: Column<AssetListItem>[] = [
    {
      key: 'name',
      header: t('fields.name'),
      sortKey: 'name',
      cell: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
            <AssetTypeIcon type={row.type} className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{row.name}</span>
            <span className="block truncate text-2xs text-muted">{[row.manufacturer, row.model].filter(Boolean).join(' ') || te(`AssetType.${row.type}`)}</span>
          </span>
        </span>
      ),
    },
    { key: 'type', header: t('fields.type'), sortKey: 'type', cell: (row) => te(`AssetType.${row.type}`), hideBelow: 'xl' },
    { key: 'serial', header: t('fields.serialNumber'), cell: (row) => <span className="font-mono text-2xs" dir="ltr">{row.serialNumber ?? '—'}</span>, hideBelow: 'lg' },
    { key: 'ip', header: t('fields.ipAddress'), cell: (row) => <span className="font-mono text-2xs" dir="ltr">{row.ipAddress ?? '—'}</span>, hideBelow: 'lg' },
    { key: 'location', header: t('fields.location'), cell: (row) => row.location ?? '—', hideBelow: 'md' },
    { key: 'assigned', header: t('fields.assignedTo'), cell: (row) => row.assignedEmployeeName ?? row.departmentName ?? <span className="text-subtle">{t('unassigned')}</span>, hideBelow: 'md' },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <StatusBadge type="AssetStatus" value={row.status} /> },
    { key: 'warranty', header: t('fields.warranty'), sortKey: 'warrantyExpiresOn', cell: (row) => (row.warrantyExpiresOn ? <Badge tone={row.isWarrantyActive ? 'success' : 'danger'}>{formatDate(row.warrantyExpiresOn)}</Badge> : '—'), hideBelow: 'xl' },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={can(Permissions.Assets.Manage) && <ButtonLink to="/assets/new" icon={<Plus className="size-4" />}>{t('create')}</ButtonLink>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('stats.total')} value={formatNumber(total.data?.totalCount)} icon={<Network className="size-5" />} loading={total.isLoading} />
        <StatCard label={t('stats.inUse')} value={formatNumber(inUse.data?.totalCount)} icon={<CheckCircle2 className="size-5" />} tone="success" loading={inUse.isLoading} />
        <StatCard label={t('stats.maintenance')} value={formatNumber(maintenance.data?.totalCount)} icon={<Wrench className="size-5" />} tone="warning" loading={maintenance.isLoading} />
        <StatCard label={t('stats.warranty')} value={formatNumber(expiring.data?.totalCount)} icon={<ShieldAlert className="size-5" />} tone={expiring.data && expiring.data.totalCount > 0 ? 'danger' : 'neutral'} loading={expiring.isLoading} />
      </div>
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <Select aria-label={t('fields.type')} value={filters.type ?? ''} onChange={(event) => list.setFilter('type', event.target.value)} placeholder={t('filters.anyType')} options={assetTypes.map((value) => ({ value, label: te(`AssetType.${value}`) }))} />
              <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={assetStatuses.map((value) => ({ value, label: te(`AssetStatus.${value}`) }))} />
              <Input value={filters.location ?? ''} onChange={(event) => list.setFilter('location', event.target.value)} placeholder={t('fields.location')} aria-label={t('fields.location')} />
              <div className="flex h-10 items-center">
                <Checkbox id="warranty-expiring" checked={filters.warranty === 'true'} onChange={(event) => list.setFilter('warranty', event.target.checked ? 'true' : undefined)} label={t('filters.warrantyExpiring')} />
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
          onRowClick={(row) => navigate(`/assets/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          empty={<EmptyState icon={<Network className="size-6" />} title={t('empty')} description={can(Permissions.Assets.View) ? t('emptyHint') : t('emptyMine')} />}
          mobileCard={(row) => (
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground"><AssetTypeIcon type={row.type} /></span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{row.name}</span>
                  <span className="block truncate text-2xs text-muted">{row.location ?? te(`AssetType.${row.type}`)}</span>
                </span>
              </span>
              <StatusBadge type="AssetStatus" value={row.status} />
            </div>
          )}
        />
      </Card>
    </div>
  )
}

export default AssetsPage
