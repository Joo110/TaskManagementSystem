import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CheckSquare } from 'lucide-react'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { EmptyState, ProgressBar } from '@/shared/components/Feedback'
import { DueDate, PriorityLabel, TaskKey } from '@/features/tasks/components/TaskBadges'
import type { PagedResult, SortDirection } from '@/shared/types/api'
import type { TaskListItem } from '@/features/tasks/types'

export interface TaskTableProps {
  data: PagedResult<TaskListItem> | TaskListItem[] | undefined
  loading: boolean
  error?: unknown
  onRetry?: () => void
  onPageChange?: (page: number) => void
  onPageSizeChange?: (size: number) => void
  sortBy?: string
  sortDirection?: SortDirection
  onSort?: (sortBy: string, direction: SortDirection) => void
  hideProject?: boolean
  hideAssignee?: boolean
  emptyTitle?: string
}

export const TaskTable = ({ data, loading, error, onRetry, onPageChange, onPageSizeChange, sortBy, sortDirection, onSort, hideProject, hideAssignee, emptyTitle }: TaskTableProps) => {
  const { t } = useTranslation('tasks')
  const navigate = useNavigate()
  const rows = Array.isArray(data) ? data : data?.items
  const page = Array.isArray(data) ? undefined : data
  const columns: Column<TaskListItem>[] = [
    {
      key: 'title',
      header: t('fields.title'),
      sortKey: 'number',
      cell: (row) => (
        <div className="min-w-0 max-w-md">
          <div className="flex items-center gap-2">
            <TaskKey value={row.key} />
            {row.subtaskCount > 0 && <span className="text-2xs text-subtle">{t('subtaskCount', { count: row.subtaskCount })}</span>}
          </div>
          <p className="mt-0.5 truncate font-medium text-foreground">{row.title}</p>
        </div>
      ),
    },
    ...(hideProject ? [] : [{ key: 'project', header: t('fields.project'), cell: (row: TaskListItem) => <span className="text-muted">{row.projectName}</span>, hideBelow: 'xl' as const }]),
    ...(hideAssignee
      ? []
      : [{ key: 'assignee', header: t('fields.assignee'), cell: (row: TaskListItem) => (row.assigneeName ? <AvatarWithName name={row.assigneeName} size="xs" /> : <span className="text-subtle">{t('common:states.unassigned')}</span>), hideBelow: 'lg' as const }]),
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <StatusBadge type="WorkTaskStatus" value={row.status} /> },
    { key: 'priority', header: t('fields.priority'), sortKey: 'priority', cell: (row) => <PriorityLabel priority={row.priority} />, hideBelow: 'md' },
    { key: 'progress', header: t('fields.progress'), cell: (row) => <ProgressBar value={row.completionPercentage} showLabel className="w-28" tone={row.status === 'Completed' ? 'success' : 'primary'} />, hideBelow: 'xl' },
    { key: 'due', header: t('fields.dueDate'), sortKey: 'dueDate', cell: (row) => <DueDate value={row.dueDate} overdue={row.isOverdue} /> },
  ]
  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      loading={loading}
      error={error}
      onRetry={onRetry}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSort={onSort}
      onRowClick={(row) => navigate(`/tasks/${row.id}`)}
      page={page}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      rowClassName={(row) => (row.status === 'Cancelled' ? 'opacity-60' : undefined)}
      empty={<EmptyState compact icon={<CheckSquare className="size-5" />} title={emptyTitle ?? t('empty')} />}
      mobileCard={(row) => (
        <div>
          <div className="flex items-center justify-between gap-2">
            <TaskKey value={row.key} />
            <StatusBadge type="WorkTaskStatus" value={row.status} />
          </div>
          <p className="mt-1 font-medium">{row.title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-muted">
            <PriorityLabel priority={row.priority} />
            <DueDate value={row.dueDate} overdue={row.isOverdue} />
            {!hideAssignee && <span>{row.assigneeName ?? t('common:states.unassigned')}</span>}
          </div>
        </div>
      )}
    />
  )
}
