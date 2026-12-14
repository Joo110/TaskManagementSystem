import { useState, type DragEvent } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { GripVertical, Layers } from 'lucide-react'
import { Avatar } from '@/shared/components/Avatar'
import { Skeleton } from '@/shared/components/Feedback'
import { toneFor } from '@/shared/components/StatusBadge'
import { DueDate, PriorityLabel, TaskKey } from '@/features/tasks/components/TaskBadges'
import { TaskActionDialog, actionNeedsDialog, type DialogAction } from '@/features/tasks/components/TaskActionDialog'
import { useTaskList, useTaskWorkflow } from '@/features/tasks/hooks/useTasks'
import { tasksService, type WorkflowCommand } from '@/features/tasks/services/tasksService'
import type { TaskAction, TaskDetails, TaskListItem, TaskQuery } from '@/features/tasks/types'
import type { WorkTaskStatus } from '@/shared/constants/enums'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { formatNumber } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

export const boardColumns: WorkTaskStatus[] = ['ToDo', 'InProgress', 'InReview', 'Testing', 'Blocked', 'Completed']

const columnAccent: Record<string, string> = {
  neutral: 'bg-subtle',
  info: 'bg-info',
  primary: 'bg-primary',
  accent: 'bg-accent',
  danger: 'bg-danger',
  success: 'bg-success',
}

export const resolveTransition = (task: TaskDetails, target: WorkTaskStatus): TaskAction | null => {
  const from = task.status
  if (target === 'Blocked') return 'block'
  if (from === 'Blocked') return 'unblock'
  if (from === 'ToDo' && target === 'InProgress') return 'start'
  if (from === 'InProgress' && target === 'ToDo') return 'move-to-todo'
  if (from === 'InProgress' && target === 'InReview') return 'submit-review'
  if (from === 'InReview' && target === 'Testing') return 'approve-review'
  if (from === 'InReview' && (target === 'InProgress' || target === 'ToDo')) return 'reject-review'
  if (from === 'Testing' && target === 'Completed') return task.allowedActions.includes('complete') ? 'complete' : 'approve-testing'
  if (from === 'Testing' && (target === 'InProgress' || target === 'ToDo')) return 'reject-testing'
  if ((from === 'Completed' || from === 'Cancelled') && target === 'ToDo') return 'reopen'
  return null
}

const BoardCard = ({ task, onDragStart }: { task: TaskListItem; onDragStart: (event: DragEvent, task: TaskListItem) => void }) => {
  const { t } = useTranslation('tasks')
  return (
    <div
      draggable
      onDragStart={(event) => onDragStart(event, task)}
      className="group rounded-xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] transition-[box-shadow,border-color] hover:border-border-strong hover:shadow-[var(--shadow-raised)]"
    >
      <div className="flex items-start justify-between gap-2">
        <TaskKey value={task.key} />
        <GripVertical className="size-4 cursor-grab text-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
      </div>
      <Link to={`/tasks/${task.id}`} className="mt-1.5 line-clamp-2 block text-sm font-medium text-foreground hover:text-primary">
        {task.title}
      </Link>
      <p className="mt-1 truncate text-2xs text-muted">{task.projectName}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <PriorityLabel priority={task.priority} compact />
          {task.subtaskCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-2xs text-muted" title={t('subtaskCount', { count: task.subtaskCount })}>
              <Layers className="size-3.5" />
              {formatNumber(task.subtaskCount)}
            </span>
          )}
          {task.dueDate && (
            <span className="text-2xs">
              <DueDate value={task.dueDate} overdue={task.isOverdue} />
            </span>
          )}
        </div>
        {task.assigneeName ? <Avatar name={task.assigneeName} size="xs" /> : <span className="size-6 rounded-full border border-dashed border-border-strong" title={t('common:states.unassigned')} />}
      </div>
    </div>
  )
}

const BoardColumn = ({ status, query, dragging, onDrop, onDragStart }: { status: WorkTaskStatus; query: TaskQuery; dragging: TaskListItem | null; onDrop: (status: WorkTaskStatus) => void; onDragStart: (event: DragEvent, task: TaskListItem) => void }) => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  const [over, setOver] = useState(false)
  const { data, isLoading } = useTaskList({ ...query, statuses: [status], pageNumber: 1, pageSize: 30, sortBy: 'priority', sortDirection: 'Desc' })
  const canDrop = dragging !== null && dragging.status !== status
  return (
    <section
      aria-label={te(`WorkTaskStatus.${status}`)}
      onDragOver={(event) => {
        if (!canDrop) return
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        if (canDrop) onDrop(status)
      }}
      className={cn('flex w-[17.5rem] shrink-0 snap-start flex-col rounded-2xl border bg-surface-2 transition-colors sm:w-72', over ? 'border-primary bg-primary-soft' : 'border-border')}
    >
      <header className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <span className={cn('size-2 rounded-full', columnAccent[toneFor('WorkTaskStatus', status)])} />
          <h3 className="text-sm font-semibold">{te(`WorkTaskStatus.${status}`)}</h3>
        </div>
        <span className="num rounded-full bg-surface px-2 text-2xs font-semibold text-muted">{formatNumber(data?.totalCount ?? 0)}</span>
      </header>
      <div className="scrollbar-thin flex max-h-[calc(100dvh-20rem)] min-h-40 flex-col gap-2.5 overflow-y-auto px-2.5 pb-3">
        {isLoading && [1, 2, 3].map((key) => <Skeleton key={key} className="h-28 rounded-xl" />)}
        {data?.items.map((task) => <BoardCard key={task.id} task={task} onDragStart={onDragStart} />)}
        {data && data.items.length === 0 && <p className="py-8 text-center text-2xs text-subtle">{t('board.emptyColumn')}</p>}
        {data && data.totalCount > data.items.length && (
          <Link to={`/tasks?view=list&status=${status}`} className="py-2 text-center text-2xs font-medium text-primary hover:underline">
            {t('board.more', { count: data.totalCount - data.items.length })}
          </Link>
        )}
      </div>
    </section>
  )
}

export const TaskBoard = ({ query }: { query: TaskQuery }) => {
  const { t } = useTranslation('tasks')
  const workflow = useTaskWorkflow()
  const [dragging, setDragging] = useState<TaskListItem | null>(null)
  const [pending, setPending] = useState<{ task: TaskDetails; action: DialogAction } | null>(null)

  const execute = (task: TaskDetails, command: WorkflowCommand) => workflow.mutate({ id: task.id, command }, { onSettled: () => setPending(null) })

  const handleDrop = async (target: WorkTaskStatus) => {
    const item = dragging
    setDragging(null)
    if (!item) return
    try {
      const task = await tasksService.get(item.id)
      const action = resolveTransition(task, target)
      if (!action || !task.allowedActions.includes(action)) {
        toast.warning(t('board.notAllowed'), t('board.notAllowedHint'))
        return
      }
      if (actionNeedsDialog(action)) setPending({ task, action })
      else execute(task, { action } as WorkflowCommand)
    } catch (error) {
      const described = describeError(error)
      toast.error(described.title, described.description)
    }
  }

  return (
    <>
      <p className="mb-3 hidden text-2xs text-subtle md:block">{t('board.hint')}</p>
      <div className="relative scrollbar-thin -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0" onDragEnd={() => setDragging(null)}>
        {boardColumns.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            query={query}
            dragging={dragging}
            onDrop={(target) => void handleDrop(target)}
            onDragStart={(event, task) => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', task.id)
              setDragging(task)
            }}
          />
        ))}
      </div>
      <TaskActionDialog
        action={pending?.action ?? null}
        taskLabel={pending ? `${pending.task.key} · ${pending.task.title}` : ''}
        loading={workflow.isPending}
        onClose={() => setPending(null)}
        onSubmit={(command) => pending && execute(pending.task, command)}
      />
    </>
  )
}
