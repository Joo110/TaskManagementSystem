import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Archive, MoreHorizontal, Pencil, Paperclip } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { DropdownMenu } from '@/shared/components/Popover'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { TaskActionsBar } from '@/features/tasks/components/TaskActionsBar'
import { WorkflowStepper } from '@/features/tasks/components/WorkflowStepper'
import { TaskComments } from '@/features/tasks/components/TaskComments'
import { TaskDependencies, TaskHistoryCard, TaskLinkedCode, TaskReviews, TaskSidebar, TaskSubtasks, TaskTimerCard } from '@/features/tasks/components/TaskPanels'
import { PriorityLabel, TaskKey } from '@/features/tasks/components/TaskBadges'
import { useTask, useTaskAssignment } from '@/features/tasks/hooks/useTasks'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'

const TaskDetailsPage = () => {
  const { t } = useTranslation('tasks')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { can } = usePermissions()
  const { data: task, isLoading, error, refetch } = useTask(id)
  const { archive } = useTaskAssignment(id)
  const [confirmArchive, setConfirmArchive] = useState(false)

  if (isLoading) return <CardSkeleton rows={8} />
  if (error || !task) return <ErrorState error={error} onRetry={() => void refetch()} />

  const canUpdate = task.allowedActions.includes('update')
  return (
    <div>
      <PageHeader
        title={task.title}
        breadcrumbs={[{ label: t('title'), to: '/tasks' }, { label: task.projectName, to: `/projects/${task.projectId}` }, { label: task.key }]}
        meta={
          <>
            <TaskKey value={task.key} />
            <StatusBadge type="WorkTaskStatus" value={task.status} />
            <PriorityLabel priority={task.priority} />
            {task.isOverdue && <Badge tone="danger">{t('overdue')}</Badge>}
            {task.isArchived && <Badge>{t('common:states.archived')}</Badge>}
          </>
        }
        actions={
          canUpdate && (
            <>
              <ButtonLink to={`/tasks/${id}/edit`} variant="outline" icon={<Pencil className="size-4" />}>
                {t('common:actions.edit')}
              </ButtonLink>
              {can(Permissions.Tasks.Update) && (
                <DropdownMenu
                  trigger={({ toggle }) => (
                    <Button variant="outline" size="icon" onClick={toggle} aria-label={t('common:actions.more')}>
                      <MoreHorizontal className="size-4" />
                    </Button>
                  )}
                  items={[{ key: 'archive', label: t('archive'), icon: <Archive className="size-4" />, tone: 'danger', onSelect: () => setConfirmArchive(true) }]}
                />
              )}
            </>
          )
        }
      />
      <Card className="mb-6">
        <CardBody className="space-y-4">
          <WorkflowStepper status={task.status} statusBeforeBlock={task.statusBeforeBlock} />
          <TaskActionsBar task={task} />
          {task.allowedActions.filter((action) => action !== 'update' && action !== 'assign').length === 0 && !task.isArchived && <p className="text-2xs text-subtle">{t('noActions')}</p>}
        </CardBody>
      </Card>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title={t('fields.description')} />
            <CardBody>{task.description ? <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">{task.description}</div> : <p className="text-sm text-subtle">{t('noDescription')}</p>}</CardBody>
          </Card>
          <TaskReviews task={task} />
          <TaskSubtasks task={task} canCreate={can(Permissions.Tasks.Create)} />
          <TaskDependencies task={task} />
          <TaskLinkedCode task={task} />
          <Card>
            <CardHeader title={t('attachments')} icon={<Paperclip className="size-4" />} />
            <CardBody>
              <AttachmentsPanel ownerType="Task" ownerId={task.id} canUpload={!task.isArchived} canManage={canUpdate} />
            </CardBody>
          </Card>
          <TaskComments taskId={task.id} canModerate={canUpdate} />
        </div>
        <div className="space-y-6">
          <TaskSidebar task={task} />
          <TaskTimerCard task={task} />
          <TaskHistoryCard taskId={task.id} />
        </div>
      </div>
      <ConfirmDialog
        open={confirmArchive}
        onClose={() => setConfirmArchive(false)}
        onConfirm={() => archive.mutate(undefined, { onSuccess: () => navigate('/tasks', { replace: true }) })}
        loading={archive.isPending}
        title={t('archiveTitle')}
        description={t('archiveConfirm', { key: task.key })}
        confirmLabel={t('archive')}
      />
    </div>
  )
}

export default TaskDetailsPage
