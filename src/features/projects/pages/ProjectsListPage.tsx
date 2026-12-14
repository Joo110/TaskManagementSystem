import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, FolderKanban, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState, ProgressBar, progressTone } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Checkbox, Select } from '@/shared/components/Inputs'
import { ClientSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useProjectList } from '@/features/projects/hooks/useProjects'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { priorities, projectStatuses, type Priority, type ProjectStatus } from '@/shared/constants/enums'
import { formatDate, formatNumber, todayDateOnly } from '@/shared/utils/format'
import type { ProjectListItem } from '@/features/projects/types'

const isBehind = (row: ProjectListItem) => Boolean(row.expectedEndDate && row.expectedEndDate < todayDateOnly() && row.status !== 'Completed' && row.status !== 'Cancelled')

const ProjectsListPage = () => {
  const { t } = useTranslation('projects')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const canCreate = useCan(Permissions.Projects.Create)
  const list = useListState<{ status: string; priority: string; clientId: string; managerId: string; archived: string }>({ sortBy: 'startDate', sortDirection: 'Desc' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useProjectList({
    ...list.query,
    status: (filters.status || undefined) as ProjectStatus | undefined,
    priority: (filters.priority || undefined) as Priority | undefined,
    clientId: filters.clientId || undefined,
    managerId: filters.managerId || undefined,
    includeArchived: filters.archived === 'true',
  })
  const columns: Column<ProjectListItem>[] = [
    {
      key: 'name',
      header: t('fields.name'),
      sortKey: 'name',
      cell: (row) => (
        <div className="min-w-0 max-w-sm">
          <p className="truncate font-medium">{row.name}</p>
          <p className="truncate text-2xs text-muted">
            <span className="font-mono" dir="ltr">{row.code}</span>
            {row.clientName ? ` · ${row.clientName}` : ''}
          </p>
        </div>
      ),
    },
    { key: 'manager', header: t('fields.manager'), cell: (row) => (row.managerName ? <AvatarWithName name={row.managerName} size="xs" /> : <span className="text-subtle">—</span>), hideBelow: 'lg' },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <div className="flex flex-wrap gap-1"><StatusBadge type="ProjectStatus" value={row.status} />{row.isArchived && <Badge>{t('common:states.archived')}</Badge>}</div> },
    { key: 'priority', header: t('fields.priority'), sortKey: 'priority', cell: (row) => <StatusBadge type="Priority" value={row.priority} dot={false} />, hideBelow: 'xl' },
    { key: 'progress', header: t('fields.progress'), sortKey: 'progress', cell: (row) => <ProgressBar value={row.progressPercentage} showLabel className="w-36" tone={progressTone(row.progressPercentage, isBehind(row))} /> },
    {
      key: 'tasks',
      header: t('fields.openTasks'),
      cell: (row) => (
        <span className="num inline-flex items-center gap-2">
          {formatNumber(row.openTaskCount)}
          {row.overdueTaskCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-2xs font-semibold text-danger" title={t('overdueTasks')}>
              <AlertTriangle className="size-3" />
              {formatNumber(row.overdueTaskCount)}
            </span>
          )}
        </span>
      ),
      hideBelow: 'md',
    },
    { key: 'due', header: t('fields.expectedEndDate'), sortKey: 'expectedEndDate', cell: (row) => <span className={isBehind(row) ? 'font-medium text-danger' : ''}>{formatDate(row.expectedEndDate)}</span> },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={canCreate && <ButtonLink to="/projects/new" icon={<Plus className="size-4" />}>{t('create')}</ButtonLink>} />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('filters.allStatuses')} options={projectStatuses.map((value) => ({ value, label: te(`ProjectStatus.${value}`) }))} />
              <Select aria-label={t('fields.priority')} value={filters.priority ?? ''} onChange={(event) => list.setFilter('priority', event.target.value)} placeholder={t('filters.allPriorities')} options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} />
              <ClientSelect value={filters.clientId || null} onChange={(value) => list.setFilter('clientId', value ?? undefined)} placeholder={t('filters.anyClient')} />
              <EmployeeSelect value={filters.managerId || null} onChange={(value) => list.setFilter('managerId', value ?? undefined)} placeholder={t('filters.anyManager')} />
              <div className="flex h-10 items-center">
                <Checkbox id="include-archived" checked={filters.archived === 'true'} onChange={(event) => list.setFilter('archived', event.target.checked ? 'true' : undefined)} label={t('filters.includeArchived')} />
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
          onRowClick={(row) => navigate(`/projects/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          rowClassName={(row) => (row.isArchived ? 'opacity-60' : undefined)}
          empty={<EmptyState icon={<FolderKanban className="size-6" />} title={t('empty')} description={t('emptyHint')} />}
          mobileCard={(row) => (
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.name}</p>
                  <p className="text-2xs text-muted"><span className="font-mono" dir="ltr">{row.code}</span>{row.clientName ? ` · ${row.clientName}` : ''}</p>
                </div>
                <StatusBadge type="ProjectStatus" value={row.status} />
              </div>
              <ProgressBar value={row.progressPercentage} showLabel className="mt-3" tone={progressTone(row.progressPercentage, isBehind(row))} />
              <p className="mt-2 text-2xs text-muted">{t('fields.expectedEndDate')}: {formatDate(row.expectedEndDate)}</p>
            </div>
          )}
        />
      </Card>
    </div>
  )
}

export default ProjectsListPage
