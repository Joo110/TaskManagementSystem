import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Plus, UsersRound } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { DepartmentSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useTeamList } from '@/features/teams/hooks/useTeams'
import { TeamFormDialog } from '@/features/teams/components/TeamFormDialog'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatNumber } from '@/shared/utils/format'
import type { Team } from '@/features/teams/types'

const TeamsListPage = () => {
  const { t } = useTranslation('teams')
  const navigate = useNavigate()
  const canManage = useCan(Permissions.Teams.Manage)
  const [creating, setCreating] = useState(false)
  const list = useListState<{ departmentId: string; isActive: string }>({ sortBy: 'name' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useTeamList({ ...list.query, departmentId: filters.departmentId || undefined, isActive: filters.isActive ? filters.isActive === 'true' : undefined })
  const columns: Column<Team>[] = [
    { key: 'name', header: t('fields.name'), sortKey: 'name', cell: (row) => <div><p className="font-medium">{row.name}</p>{row.description && <p className="line-clamp-1 max-w-sm text-2xs text-muted">{row.description}</p>}</div> },
    { key: 'department', header: t('fields.department'), sortKey: 'department', cell: (row) => row.departmentName },
    { key: 'leader', header: t('fields.leader'), cell: (row) => (row.leaderName ? <AvatarWithName name={row.leaderName} size="xs" /> : <span className="text-subtle">—</span>), hideBelow: 'md' },
    { key: 'members', header: t('fields.members'), cell: (row) => <span className="num">{formatNumber(row.memberCount)}</span> },
    { key: 'status', header: t('common:fields.status'), cell: (row) => (row.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>) },
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={canManage && <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>{t('create')}</Button>} />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <DepartmentSelect value={filters.departmentId || null} onChange={(value) => list.setFilter('departmentId', value ?? undefined)} placeholder={t('employees:filters.allDepartments')} />
              <Select
                aria-label={t('common:fields.status')}
                value={filters.isActive ?? ''}
                onChange={(event) => list.setFilter('isActive', event.target.value)}
                placeholder={t('common:states.all')}
                options={[
                  { value: 'true', label: t('common:states.active') },
                  { value: 'false', label: t('common:states.inactive') },
                ]}
              />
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
          onRowClick={(row) => navigate(`/teams/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          empty={<EmptyState icon={<UsersRound className="size-6" />} title={t('empty')} description={t('emptyHint')} />}
          mobileCard={(row) => (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{row.name}</p>
                <p className="text-2xs text-muted">{row.departmentName} · {t('membersCount', { count: row.memberCount })}</p>
              </div>
              {row.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>}
            </div>
          )}
        />
      </Card>
      <TeamFormDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}

export default TeamsListPage
