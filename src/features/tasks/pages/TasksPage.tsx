import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarDays, Columns3, List, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Select } from '@/shared/components/Inputs'
import { SegmentedControl, Tabs } from '@/shared/components/Tabs'
import { EmployeeSelect, ProjectSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { TaskTable } from '@/features/tasks/components/TaskTable'
import { TaskBoard } from '@/features/tasks/components/TaskBoard'
import { TaskCalendar } from '@/features/tasks/components/TaskCalendar'
import { useTaskList } from '@/features/tasks/hooks/useTasks'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { priorities, taskStatuses, type Priority, type WorkTaskStatus } from '@/shared/constants/enums'
import type { TaskQuery } from '@/features/tasks/types'

type View = 'list' | 'board' | 'calendar'
type Scope = 'all' | 'mine' | 'review' | 'testing' | 'overdue' | 'blocked'

const TasksPage = () => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  const { can } = usePermissions()
  const list = useListState<{ view: string; scope: string; projectId: string; assigneeId: string; priority: string; status: string }>({ sortBy: 'createdAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const view = (['list', 'board', 'calendar'].includes(filters.view) ? filters.view : 'list') as View
  const scope = (filters.scope || 'all') as Scope

  const baseQuery = useMemo<TaskQuery>(
    () => ({
      search: list.state.search || undefined,
      projectId: filters.projectId || undefined,
      assigneeId: scope === 'mine' ? undefined : filters.assigneeId || undefined,
      priority: (filters.priority || undefined) as Priority | undefined,
      assignedToMe: scope === 'mine' || undefined,
      pendingMyReview: scope === 'review' || undefined,
      pendingTesting: scope === 'testing' || undefined,
      overdue: scope === 'overdue' || undefined,
      statuses: scope === 'blocked' ? ['Blocked'] : filters.status && view !== 'board' ? [filters.status as WorkTaskStatus] : undefined,
      topLevelOnly: view === 'board' || undefined,
    }),
    [list.state.search, filters.projectId, filters.assigneeId, filters.priority, filters.status, scope, view],
  )
  const tableQuery = { ...baseQuery, ...list.query, search: baseQuery.search }
  const table = useTaskList(tableQuery, view === 'list')

  const scopes = [
    { key: 'all', label: t('scopes.all') },
    { key: 'mine', label: t('scopes.mine') },
    { key: 'review', label: t('scopes.review'), hidden: !can(Permissions.Tasks.Review) },
    { key: 'testing', label: t('scopes.testing'), hidden: !can(Permissions.Tasks.Test) },
    { key: 'overdue', label: t('scopes.overdue') },
    { key: 'blocked', label: t('scopes.blocked') },
  ]

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          <>
            <SegmentedControl<View>
              value={view}
              onChange={(next) => list.setFilter('view', next === 'list' ? undefined : next)}
              options={[
                { value: 'list', label: t('views.list'), icon: <List className="size-4" /> },
                { value: 'board', label: t('views.board'), icon: <Columns3 className="size-4" /> },
                { value: 'calendar', label: t('views.calendar'), icon: <CalendarDays className="size-4" /> },
              ]}
            />
            {can(Permissions.Tasks.Create) && (
              <ButtonLink to="/tasks/new" icon={<Plus className="size-4" />}>
                {t('create')}
              </ButtonLink>
            )}
          </>
        }
      />
      <Tabs items={scopes} value={scope} onChange={(key) => list.setFilter('scope', key === 'all' ? undefined : key)} className="mb-4" />
      <Card className={view === 'board' ? 'mb-4' : undefined}>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} placeholder={t('searchPlaceholder')} />}
          activeCount={[filters.projectId, filters.assigneeId, filters.priority, filters.status].filter(Boolean).length}
          onReset={() => list.setFilters({ projectId: undefined, assigneeId: undefined, priority: undefined, status: undefined })}
          filters={
            <>
              <ProjectSelect value={filters.projectId || null} onChange={(value) => list.setFilter('projectId', value ?? undefined)} placeholder={t('filters.anyProject')} />
              {scope !== 'mine' && <EmployeeSelect value={filters.assigneeId || null} onChange={(value) => list.setFilter('assigneeId', value ?? undefined)} placeholder={t('filters.anyAssignee')} />}
              <Select aria-label={t('fields.priority')} value={filters.priority ?? ''} onChange={(event) => list.setFilter('priority', event.target.value)} placeholder={t('filters.anyPriority')} options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} />
              {view !== 'board' && scope !== 'blocked' && (
                <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('filters.anyStatus')} options={taskStatuses.map((value) => ({ value, label: te(`WorkTaskStatus.${value}`) }))} />
              )}
            </>
          }
        />
        {view === 'list' && (
          <TaskTable
            data={table.data}
            loading={table.isLoading || table.isFetching}
            error={table.error}
            onRetry={() => void table.refetch()}
            sortBy={list.state.sortBy}
            sortDirection={list.state.sortDirection}
            onSort={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
          />
        )}
        {view === 'calendar' && <TaskCalendar query={baseQuery} />}
      </Card>
      {view === 'board' && <TaskBoard query={baseQuery} />}
    </div>
  )
}

export default TasksPage
