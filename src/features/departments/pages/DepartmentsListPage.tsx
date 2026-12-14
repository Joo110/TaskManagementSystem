import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Building2, FolderKanban, Plus, Users, UsersRound } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { CardSkeleton, EmptyState, ErrorState } from '@/shared/components/Feedback'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { Pagination } from '@/shared/components/Pagination'
import { useListState } from '@/shared/hooks/useListState'
import { useDepartmentList } from '@/features/departments/hooks/useDepartments'
import { DepartmentFormDialog } from '@/features/departments/components/DepartmentFormDialog'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatNumber } from '@/shared/utils/format'

const DepartmentsListPage = () => {
  const { t } = useTranslation('departments')
  const canManage = useCan(Permissions.Departments.Manage)
  const list = useListState<{ isActive: string }>({ sortBy: 'name', pageSize: 12 })
  const [creating, setCreating] = useState(false)
  const isActive = list.state.filters.isActive
  const { data, isLoading, error, refetch } = useDepartmentList({ ...list.query, isActive: isActive ? isActive === 'true' : undefined })

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          canManage && (
            <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
              {t('create')}
            </Button>
          )
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />
        <div className="sm:w-48">
          <Select
            aria-label={t('common:fields.status')}
            value={isActive ?? ''}
            onChange={(event) => list.setFilter('isActive', event.target.value)}
            placeholder={t('common:states.all')}
            options={[
              { value: 'true', label: t('common:states.active') },
              { value: 'false', label: t('common:states.inactive') },
            ]}
          />
        </div>
      </div>
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((key) => (
            <CardSkeleton key={key} rows={3} />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <Card>
          <EmptyState icon={<Building2 className="size-6" />} title={t('empty')} description={t('emptyHint')} />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.items.map((department) => (
              <Link key={department.id} to={`/departments/${department.id}`} className="group">
                <Card className="h-full transition-[box-shadow,border-color] group-hover:border-border-strong group-hover:shadow-[var(--shadow-raised)]">
                  <CardBody>
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                        <Building2 className="size-5" />
                      </span>
                      {department.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>}
                    </div>
                    <h3 className="mt-4 text-base font-semibold group-hover:text-primary">{department.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{department.description ?? t('noDescription')}</p>
                    <div className="mt-4">{department.managerName ? <AvatarWithName name={department.managerName} subtitle={t('fields.manager')} size="xs" /> : <span className="text-2xs text-subtle">{t('noManager')}</span>}</div>
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                      {[
                        { icon: Users, value: department.employeeCount, label: t('stats.employees') },
                        { icon: UsersRound, value: department.teamCount, label: t('stats.teams') },
                        { icon: FolderKanban, value: department.activeProjectCount, label: t('stats.projects') },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <p className="num text-lg font-bold">{formatNumber(stat.value)}</p>
                          <p className="text-2xs text-muted">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
          <Card className="mt-4">
            <Pagination pageNumber={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} totalPages={data.totalPages} onPageChange={list.setPage} />
          </Card>
        </>
      )}
      <DepartmentFormDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  )
}

export default DepartmentsListPage
