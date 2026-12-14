import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { GitBranch, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { ProjectSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useRepositoryList } from '@/features/repositories/hooks/useRepositories'
import { LinkRepositoryDialog } from '@/features/repositories/components/RepositoryDialogs'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { gitProviders, repositoryConnectionStatuses, type GitProvider, type RepositoryConnectionStatus } from '@/shared/constants/enums'
import { formatDateTime } from '@/shared/utils/format'
import type { Repository } from '@/features/repositories/types'

const RepositoriesListPage = () => {
  const { t } = useTranslation('repositories')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const canManage = useCan(Permissions.Repositories.Manage)
  const [linking, setLinking] = useState(params.get('link') === '1' && canManage)
  const list = useListState<{ projectId: string; provider: string; connectionStatus: string; link: string }>({ sortBy: 'name' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useRepositoryList({
    ...list.query,
    projectId: filters.projectId || undefined,
    provider: (filters.provider || undefined) as GitProvider | undefined,
    connectionStatus: (filters.connectionStatus || undefined) as RepositoryConnectionStatus | undefined,
  })
  const columns: Column<Repository>[] = [
    { key: 'name', header: t('fields.name'), sortKey: 'name', cell: (row) => <div className="min-w-0"><p className="font-medium">{row.name}</p><p className="truncate font-mono text-2xs text-subtle" dir="ltr">{row.providerPath}</p></div> },
    { key: 'provider', header: t('fields.provider'), sortKey: 'provider', cell: (row) => <Badge tone="neutral">{row.provider}</Badge> },
    { key: 'project', header: t('fields.project'), cell: (row) => row.projectName, hideBelow: 'md' },
    { key: 'branch', header: t('fields.defaultBranch'), cell: (row) => <span className="font-mono text-2xs" dir="ltr">{row.defaultBranch}</span>, hideBelow: 'xl' },
    { key: 'status', header: t('fields.status'), cell: (row) => <StatusBadge type="RepositoryConnectionStatus" value={row.connectionStatus} /> },
    { key: 'synced', header: t('fields.lastSynced'), sortKey: 'lastSyncedAt', cell: (row) => <span className="text-muted">{row.lastSyncedAt ? formatDateTime(row.lastSyncedAt) : t('neverSynced')}</span>, hideBelow: 'lg' },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={canManage && <Button icon={<Plus className="size-4" />} onClick={() => setLinking(true)}>{t('link')}</Button>} />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} />}
          activeCount={[filters.projectId, filters.provider, filters.connectionStatus].filter(Boolean).length}
          onReset={list.reset}
          filters={
            <>
              <ProjectSelect value={filters.projectId || null} onChange={(value) => list.setFilter('projectId', value ?? undefined)} placeholder={t('filters.anyProject')} />
              <Select aria-label={t('fields.provider')} value={filters.provider ?? ''} onChange={(event) => list.setFilter('provider', event.target.value)} placeholder={t('filters.anyProvider')} options={gitProviders.map((value) => ({ value, label: value }))} />
              <Select aria-label={t('fields.status')} value={filters.connectionStatus ?? ''} onChange={(event) => list.setFilter('connectionStatus', event.target.value)} placeholder={t('common:states.all')} options={repositoryConnectionStatuses.map((value) => ({ value, label: te(`RepositoryConnectionStatus.${value}`) }))} />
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
          onRowClick={(row) => navigate(`/repositories/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          empty={<EmptyState icon={<GitBranch className="size-6" />} title={t('empty')} description={t('emptyHint')} />}
          mobileCard={(row) => (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{row.name}</p>
                <p className="truncate text-2xs text-muted">{row.provider} · {row.projectName}</p>
              </div>
              <StatusBadge type="RepositoryConnectionStatus" value={row.connectionStatus} />
            </div>
          )}
        />
      </Card>
      <LinkRepositoryDialog
        open={linking}
        onClose={() => {
          setLinking(false)
          if (filters.link) list.setFilter('link', undefined)
        }}
        defaultProjectId={params.get('projectId')}
        onCreated={(repository) => navigate(`/repositories/${repository.id}`)}
      />
    </div>
  )
}

export default RepositoriesListPage
