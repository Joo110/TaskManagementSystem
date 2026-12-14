import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Plus, Users } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { AvatarWithName } from '@/shared/components/Avatar'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { EmptyState } from '@/shared/components/Feedback'
import { DepartmentSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useEmployeeList } from '@/features/employees/hooks/useEmployees'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { employmentStatuses, employmentTypes, type EmploymentStatus, type EmploymentType } from '@/shared/constants/enums'
import type { EmployeeListItem } from '@/features/employees/types'

const EmployeesListPage = () => {
  const { t } = useTranslation('employees')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const canCreate = useCan(Permissions.Employees.Create)
  const list = useListState<{ departmentId: string; employmentStatus: string; employmentType: string; isActive: string }>({ sortBy: 'fullName' })
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useEmployeeList({
    ...list.query,
    departmentId: filters.departmentId || undefined,
    employmentStatus: (filters.employmentStatus || undefined) as EmploymentStatus | undefined,
    employmentType: (filters.employmentType || undefined) as EmploymentType | undefined,
    isActive: filters.isActive === '' || filters.isActive === undefined ? undefined : filters.isActive === 'true',
  })

  const columns: Column<EmployeeListItem>[] = [
    { key: 'name', header: t('fields.fullName'), sortKey: 'fullName', cell: (row) => <AvatarWithName name={row.fullName} subtitle={row.email} fileId={row.profileImageFileId} /> },
    { key: 'number', header: t('fields.employeeNumber'), sortKey: 'employeeNumber', cell: (row) => <span className="num font-mono text-2xs text-muted">{row.employeeNumber}</span>, hideBelow: 'xl' },
    {
      key: 'job',
      header: t('fields.jobTitle'),
      sortKey: 'jobTitle',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate">{row.jobTitle}</p>
          {row.specialization && <p className="truncate text-2xs text-muted">{row.specialization}</p>}
        </div>
      ),
    },
    { key: 'department', header: t('fields.department'), cell: (row) => row.departmentName ?? <span className="text-subtle">—</span>, hideBelow: 'lg' },
    { key: 'team', header: t('fields.team'), cell: (row) => row.teamName ?? <span className="text-subtle">—</span>, hideBelow: 'xl' },
    {
      key: 'status',
      header: t('fields.employmentStatus'),
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          <StatusBadge type="EmploymentStatus" value={row.employmentStatus} />
          {!row.isActive && <Badge tone="danger">{t('deactivated')}</Badge>}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          canCreate && (
            <ButtonLink to="/employees/new" icon={<Plus className="size-4" />}>
              {t('create')}
            </ButtonLink>
          )
        }
      />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
          filters={
            <>
              <DepartmentSelect value={filters.departmentId || null} onChange={(value) => list.setFilter('departmentId', value ?? undefined)} placeholder={t('filters.allDepartments')} />
              <Select
                aria-label={t('fields.employmentStatus')}
                value={filters.employmentStatus ?? ''}
                onChange={(event) => list.setFilter('employmentStatus', event.target.value)}
                placeholder={t('filters.allStatuses')}
                options={employmentStatuses.map((value) => ({ value, label: te(`EmploymentStatus.${value}`) }))}
              />
              <Select
                aria-label={t('fields.employmentType')}
                value={filters.employmentType ?? ''}
                onChange={(event) => list.setFilter('employmentType', event.target.value)}
                placeholder={t('filters.allTypes')}
                options={employmentTypes.map((value) => ({ value, label: te(`EmploymentType.${value}`) }))}
              />
              <Select
                aria-label={t('filters.account')}
                value={filters.isActive ?? ''}
                onChange={(event) => list.setFilter('isActive', event.target.value)}
                placeholder={t('filters.anyActivity')}
                options={[
                  { value: 'true', label: t('common:states.active') },
                  { value: 'false', label: t('deactivated') },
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
          onRowClick={(row) => navigate(`/employees/${row.id}`)}
          page={data}
          onPageChange={list.setPage}
          onPageSizeChange={list.setPageSize}
          caption={t('title')}
          empty={<EmptyState icon={<Users className="size-6" />} title={t('empty')} description={list.activeFilterCount > 0 || list.state.search ? t('common:states.noResultsHint') : t('emptyHint')} />}
          mobileCard={(row) => (
            <div className="flex items-center justify-between gap-3">
              <AvatarWithName name={row.fullName} subtitle={`${row.jobTitle}${row.departmentName ? ` · ${row.departmentName}` : ''}`} fileId={row.profileImageFileId} size="md" />
              <StatusBadge type="EmploymentStatus" value={row.employmentStatus} />
            </div>
          )}
        />
      </Card>
    </div>
  )
}

export default EmployeesListPage
