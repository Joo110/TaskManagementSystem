import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { priorities, taskStatuses } from '@/shared/constants/enums'
import { Ban, CheckCircle2, Circle, ExternalLink, GitCommitHorizontal, GitMerge, GitPullRequest, History, Link2, Lock, Plus, ShieldCheck, Timer, Unlink, XCircle } from 'lucide-react'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { DescriptionList, EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { Timeline } from '@/shared/components/Timeline'
import { Pagination } from '@/shared/components/Pagination'
import { Dialog } from '@/shared/components/Overlay'
import { Textarea } from '@/shared/components/Inputs'
import { EmployeeSelect, TaskSelect, TeamSelect } from '@/shared/components/EntitySelects'
import { DueDate, PriorityLabel, TaskKey } from '@/features/tasks/components/TaskBadges'
import { useTaskAssignment, useTaskDependencies, useTaskHistory, useTaskTimeSummary } from '@/features/tasks/hooks/useTasks'
import { useActiveTimer, useTimerActions } from '@/features/time-tracking/hooks/useTimeTracking'
import { useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import type { TaskDetails } from '@/features/tasks/types'
import { formatDate, formatDateTime, formatHours, formatRelative } from '@/shared/utils/format'

export const TaskSidebar = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const assignment = useTaskAssignment(task.id)
  const canAssign = task.allowedActions.includes('assign')
  const [editingAssignee, setEditingAssignee] = useState(false)
  const [editingTeam, setEditingTeam] = useState(false)
  return (
    <Card>
      <CardBody className="space-y-5">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-2xs font-medium text-subtle">{t('fields.assignee')}</span>
            {canAssign && (
              <button type="button" className="text-2xs font-medium text-primary hover:underline" onClick={() => setEditingAssignee((value) => !value)}>
                {editingAssignee ? t('common:actions.close') : t('common:actions.change')}
              </button>
            )}
          </div>
          {editingAssignee ? (
            <EmployeeSelect value={task.assigneeId} selectedLabel={task.assigneeName} onChange={(value) => assignment.assign.mutate(value, { onSuccess: () => setEditingAssignee(false) })} disabled={assignment.assign.isPending} />
          ) : task.assigneeId ? (
            <Link to={`/employees/${task.assigneeId}`} className="text-sm font-medium hover:text-primary">
              {task.assigneeName}
            </Link>
          ) : (
            <span className="text-sm text-subtle">{t('common:states.unassigned')}</span>
          )}
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-2xs font-medium text-subtle">{t('fields.team')}</span>
            {canAssign && (
              <button type="button" className="text-2xs font-medium text-primary hover:underline" onClick={() => setEditingTeam((value) => !value)}>
                {editingTeam ? t('common:actions.close') : t('common:actions.change')}
              </button>
            )}
          </div>
          {editingTeam ? (
            <TeamSelect value={task.teamId} selectedLabel={task.teamName} onChange={(value) => assignment.assignTeam.mutate(value, { onSuccess: () => setEditingTeam(false) })} disabled={assignment.assignTeam.isPending} />
          ) : (
            <span className="text-sm">{task.teamName ?? <span className="text-subtle">—</span>}</span>
          )}
        </div>
        <DescriptionList
          columns={1}
          items={[
            { label: t('fields.project'), value: <Link to={`/projects/${task.projectId}`} className="text-primary hover:underline">{task.projectName}</Link> },
            { label: t('fields.parentTask'), value: task.parentTaskId ? <Link to={`/tasks/${task.parentTaskId}`} className="text-primary hover:underline">{task.parentTaskKey}</Link> : '—', hidden: !task.parentTaskId },
            { label: t('fields.priority'), value: <PriorityLabel priority={task.priority} /> },
            { label: t('fields.startDate'), value: formatDate(task.startDate) },
            { label: t('fields.dueDate'), value: <DueDate value={task.dueDate} overdue={task.isOverdue} withTime /> },
            { label: t('fields.estimatedVsActual'), value: <span className="num">{formatHours(task.estimatedHours)} / {formatHours(task.actualHours)}</span> },
            { label: t('fields.completion'), value: <ProgressBar value={task.completionPercentage} showLabel tone={task.status === 'Completed' ? 'success' : 'primary'} /> },
            { label: t('fields.completedAt'), value: formatDateTime(task.completedAt), hidden: !task.completedAt },
            { label: t('fields.createdBy'), value: `${task.createdByName} · ${formatDate(task.createdAt)}` },
          ]}
        />
      </CardBody>
    </Card>
  )
}

export const TaskTimerCard = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const user = useCurrentUser()
  const { data: timer } = useActiveTimer(Boolean(user?.employeeId))
  const actions = useTimerActions()
  const summary = useTaskTimeSummary(task.id)
  const [starting, setStarting] = useState(false)
  const [note, setNote] = useState('')
  const runningHere = timer?.taskId === task.id
  const terminal = task.status === 'Completed' || task.status === 'Cancelled'
  return (
    <Card>
      <CardHeader title={t('timer.title')} icon={<Timer className="size-4" />} />
      <CardBody className="space-y-4">
        <p className="text-sm text-muted">{summary.data ? t('timer.logged', { hours: formatHours(summary.data.totalHours) }) : t('common:states.loading')}</p>
        {user?.employeeId && !terminal && (
          runningHere ? (
            <Button variant="danger" className="w-full" loading={actions.stop.isPending} onClick={() => actions.stop.mutate()}>
              {t('timer.stop')}
            </Button>
          ) : (
            <>
              <Button variant="soft" className="w-full" icon={<Timer className="size-4" />} onClick={() => setStarting(true)}>
                {t('timer.start')}
              </Button>
              {timer && <p className="text-2xs text-warning">{t('timer.runningElsewhere', { task: timer.taskKey })}</p>}
            </>
          )
        )}
        {summary.data && summary.data.byDay.length > 0 && (
          <ul className="space-y-1.5 border-t border-border pt-3">
            {summary.data.byDay.slice(-5).map((day) => (
                <li key={day.date} className="flex justify-between text-2xs text-muted">
                  <span>{formatDate(day.date)}</span>
                  <span className="num">{formatHours(day.totalMinutes / 60)}</span>
                </li>
              ))}
          </ul>
        )}
      </CardBody>
      <Dialog
        open={starting}
        onClose={() => setStarting(false)}
        title={t('timer.start')}
        description={timer ? t('timer.switchHint', { task: timer.taskKey }) : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setStarting(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button loading={actions.start.isPending} onClick={() => actions.start.mutate({ taskId: task.id, description: note.trim() || null }, { onSuccess: () => { setStarting(false); setNote('') } })}>
              {t('timer.start')}
            </Button>
          </>
        }
      >
        <Textarea data-autofocus rows={3} value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} placeholder={t('timer.notePlaceholder')} aria-label={t('timer.notePlaceholder')} />
      </Dialog>
    </Card>
  )
}

export const TaskSubtasks = ({ task, canCreate }: { task: TaskDetails; canCreate: boolean }) => {
  const { t } = useTranslation('tasks')
  return (
    <Card>
      <CardHeader
        title={t('subtasks.title')}
        description={task.subtasks.length > 0 ? t('subtasks.progress', { done: task.subtasks.filter((item) => item.status === 'Completed').length, total: task.subtasks.length }) : undefined}
        actions={canCreate && !task.parentTaskId && task.status !== 'Completed' && task.status !== 'Cancelled' && <ButtonLink to={`/tasks/new?projectId=${task.projectId}&parentTaskId=${task.id}`} size="sm" variant="outline" icon={<Plus className="size-4" />}>{t('subtasks.add')}</ButtonLink>}
      />
      {task.subtasks.length === 0 ? (
        <CardBody>
          <p className="text-sm text-subtle">{t('subtasks.empty')}</p>
        </CardBody>
      ) : (
        <ul className="divide-y divide-border">
          {task.subtasks.map((subtask) => (
            <li key={subtask.id}>
              <Link to={`/tasks/${subtask.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                <TaskKey value={subtask.key} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{subtask.title}</span>
                <span className="hidden text-2xs text-muted sm:inline">{subtask.assigneeName ?? t('common:states.unassigned')}</span>
                <StatusBadge type="WorkTaskStatus" value={subtask.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export const TaskDependencies = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const dependencies = useTaskDependencies(task.id)
  const canEdit = task.allowedActions.includes('update')
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <Card>
      <CardHeader title={t('dependencies.title')} description={t('dependencies.hint')} icon={<Link2 className="size-4" />} actions={canEdit && <Button size="sm" variant="outline" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>{t('dependencies.add')}</Button>} />
      <CardBody className="grid gap-5 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 text-2xs font-semibold text-subtle">{t('dependencies.dependsOn')}</h4>
          {task.dependsOn.length === 0 ? (
            <p className="text-sm text-subtle">{t('dependencies.none')}</p>
          ) : (
            <ul className="space-y-2">
              {task.dependsOn.map((item) => (
                <li key={item.id} className="flex items-center gap-2">
                  {item.status !== 'Completed' && <Lock className="size-3.5 shrink-0 text-warning" aria-label={t('dependencies.blocking')} />}
                  <Link to={`/tasks/${item.id}`} className="min-w-0 flex-1 truncate text-sm hover:text-primary">
                    <TaskKey value={item.key} /> {item.title}
                  </Link>
                  <StatusBadge type="WorkTaskStatus" value={item.status} dot={false} />
                  {canEdit && (
                    <button type="button" onClick={() => dependencies.remove.mutate(item.id)} className="rounded p-1 text-subtle hover:bg-danger-soft hover:text-danger" aria-label={t('dependencies.remove')} title={t('dependencies.remove')}>
                      <Unlink className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h4 className="mb-2 text-2xs font-semibold text-subtle">{t('dependencies.blocks')}</h4>
          {task.blocks.length === 0 ? (
            <p className="text-sm text-subtle">{t('dependencies.none')}</p>
          ) : (
            <ul className="space-y-2">
              {task.blocks.map((item) => (
                <li key={item.id} className="flex items-center gap-2">
                  <Link to={`/tasks/${item.id}`} className="min-w-0 flex-1 truncate text-sm hover:text-primary">
                    <TaskKey value={item.key} /> {item.title}
                  </Link>
                  <StatusBadge type="WorkTaskStatus" value={item.status} dot={false} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardBody>
      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title={t('dependencies.add')}
        description={t('dependencies.addHint')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={!selected} loading={dependencies.add.isPending} onClick={() => selected && dependencies.add.mutate(selected, { onSuccess: () => { setAdding(false); setSelected(null) } })}>
              {t('common:actions.add')}
            </Button>
          </>
        }
      >
        <TaskSelect projectId={task.projectId} value={selected} onChange={setSelected} excludeIds={[task.id, ...task.dependsOn.map((item) => item.id)]} />
      </Dialog>
    </Card>
  )
}

export const TaskReviews = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  if (task.reviews.length === 0 && !task.blockReason) return null
  return (
    <Card>
      <CardHeader title={t('reviews.title')} icon={<ShieldCheck className="size-4" />} />
      <CardBody className="space-y-3">
        {task.status === 'Blocked' && task.blockReason && (
          <div className="rounded-xl border border-danger/25 bg-danger-soft p-3.5 text-sm">
            <p className="font-semibold text-danger">{t('reviews.blockReason')}</p>
            <p className="mt-1 whitespace-pre-wrap text-foreground">{task.blockReason}</p>
          </div>
        )}
        {[...task.reviews]
          .sort((a, b) => b.decidedAt.localeCompare(a.decidedAt))
          .map((review) => (
            <div key={review.id} className="rounded-xl border border-border p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{te(`ReviewStage.${review.stage}`)}</Badge>
                <StatusBadge type="ReviewDecision" value={review.decision} />
                <span className="text-sm font-medium">{review.reviewerName}</span>
                <time className="ms-auto text-2xs text-subtle">{formatDateTime(review.decidedAt)}</time>
              </div>
              {review.feedback && <p className="mt-2 text-sm whitespace-pre-wrap text-muted">{review.feedback}</p>}
            </div>
          ))}
      </CardBody>
    </Card>
  )
}

export const TaskLinkedCode = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  if (task.commits.length === 0 && task.pullRequests.length === 0) return null
  return (
    <Card>
      <CardHeader title={t('code.title')} icon={<GitMerge className="size-4" />} />
      <CardBody className="space-y-4">
        {task.pullRequests.map((pr) => (
          <div key={pr.id} className="flex items-start gap-3">
            <GitPullRequest className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                #{pr.number} {pr.title}
              </p>
              <p className="font-mono text-2xs text-muted" dir="ltr">
                {pr.repositoryName} · {pr.sourceBranch} → {pr.targetBranch}
              </p>
            </div>
            <StatusBadge type="PullRequestState" value={pr.state} />
            {pr.url && (
              <a href={pr.url} target="_blank" rel="noopener noreferrer" className="text-subtle hover:text-primary" aria-label={t('code.open')}>
                <ExternalLink className="size-4" />
              </a>
            )}
          </div>
        ))}
        {task.commits.map((commit) => (
          <div key={commit.id} className="flex items-start gap-3">
            <GitCommitHorizontal className="mt-0.5 size-4 shrink-0 text-subtle" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm" title={commit.message}>
                {commit.message}
              </p>
              <p className="text-2xs text-muted">
                <span className="font-mono" dir="ltr">{commit.sha.slice(0, 8)}</span> · {commit.authorName} · {formatRelative(commit.committedAt)} · {commit.repositoryName}
              </p>
            </div>
            {commit.url && (
              <a href={commit.url} target="_blank" rel="noopener noreferrer" className="text-subtle hover:text-primary" aria-label={t('code.open')}>
                <ExternalLink className="size-4" />
              </a>
            )}
          </div>
        ))}
        <p className="text-2xs text-subtle">{t('code.hint', { states: te('PullRequestState.Merged') })}</p>
      </CardBody>
    </Card>
  )
}

export const TaskHistoryCard = ({ taskId }: { taskId: string }) => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  const [page, setPage] = useState(1)
  const historyValue = (value: string | null) => {
    if (!value) return '—'
    if ((taskStatuses as readonly string[]).includes(value)) return te(`WorkTaskStatus.${value}`)
    if ((priorities as readonly string[]).includes(value)) return te(`Priority.${value}`)
    return value
  }
  const { data, isLoading, error, refetch } = useTaskHistory(taskId, { pageNumber: page, pageSize: 15 })
  return (
    <Card>
      <CardHeader title={t('history.title')} icon={<History className="size-4" />} />
      <CardBody>
        {isLoading ? (
          <SkeletonLines lines={5} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.items.length === 0 ? (
          <EmptyState compact title={t('history.empty')} />
        ) : (
          <>
            <Timeline
              items={data.items.map((item) => ({
                id: item.id,
                title: te(`TaskHistoryAction.${item.action}`),
                time: <span title={formatDateTime(item.occurredAt)}>{formatRelative(item.occurredAt)}</span>,
                tone: item.action.includes('Rejected') || item.action === 'Blocked' || item.action === 'Cancelled' ? 'danger' : item.action.includes('Approved') || item.action === 'Completed' ? 'success' : 'neutral',
                icon: item.action.includes('Rejected') || item.action === 'Cancelled' ? <XCircle className="size-4" /> : item.action === 'Blocked' ? <Ban className="size-4" /> : item.action.includes('Approved') || item.action === 'Completed' ? <CheckCircle2 className="size-4" /> : <Circle className="size-3" />,
                description: (
                  <span>
                    {item.actorName ?? t('history.system')}
                    {item.oldValue || item.newValue ? (
                      <span className="ms-1">
                        · <span className="line-through opacity-70">{historyValue(item.oldValue)}</span> → <span className="font-medium text-foreground">{historyValue(item.newValue)}</span>
                      </span>
                    ) : null}
                    {item.details && <span className="mt-0.5 block whitespace-pre-wrap">{item.details}</span>}
                  </span>
                ),
              }))}
            />
            <Pagination pageNumber={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} totalPages={data.totalPages} onPageChange={setPage} />
          </>
        )}
      </CardBody>
    </Card>
  )
}
