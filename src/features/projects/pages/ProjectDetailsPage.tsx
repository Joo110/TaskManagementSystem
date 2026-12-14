import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Archive, ArchiveRestore, ChevronDown, MoreHorizontal, Pencil, RefreshCcw, Trash2 } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { CardSkeleton, ErrorState, ProgressBar } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { DropdownMenu } from '@/shared/components/Popover'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { MilestonesPanel } from '@/features/projects/components/MilestonesPanel'
import { ProjectTeamPanel } from '@/features/projects/components/ProjectTeamPanel'
import { ProjectActivityTab, ProjectOverviewTab, ProjectReportsTab, ProjectRepositoriesTab, ProjectTasksTab } from '@/features/projects/components/ProjectTabs'
import { useProject, useProjectActions } from '@/features/projects/hooks/useProjects'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { projectStatuses, type ProjectStatus } from '@/shared/constants/enums'
import { formatNumber } from '@/shared/utils/format'

const ProjectDetailsPage = () => {
  const { t } = useTranslation('projects')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { can } = usePermissions()
  const { data: project, isLoading, error, refetch } = useProject(id)
  const actions = useProjectActions(id)
  const [confirm, setConfirm] = useState<'archive' | 'delete' | null>(null)
  const [pendingStatus, setPendingStatus] = useState<ProjectStatus | null>(null)
  const canUpdate = can(Permissions.Projects.Update)
  const tabs = [
    { key: 'overview', label: t('tabs.overview') },
    { key: 'tasks', label: t('tabs.tasks'), count: project?.tasks.total, hidden: !can(Permissions.Tasks.View) },
    { key: 'team', label: t('tabs.team'), count: project?.members.length },
    { key: 'milestones', label: t('tabs.milestones'), count: project?.milestones.length },
    { key: 'reports', label: t('tabs.reports') },
    { key: 'repositories', label: t('tabs.repositories'), hidden: !can(Permissions.Repositories.View) },
    { key: 'documents', label: t('tabs.documents') },
    { key: 'activity', label: t('tabs.activity') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'overview')

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !project) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div>
      <PageHeader
        title={project.name}
        breadcrumbs={[{ label: t('title'), to: '/projects' }, { label: project.name }]}
        meta={
          <>
            <span className="font-mono text-sm text-muted" dir="ltr">{project.code}</span>
            <StatusBadge type="ProjectStatus" value={project.status} />
            <StatusBadge type="Priority" value={project.priority} dot={false} />
            {project.isArchived && <Badge>{t('common:states.archived')}</Badge>}
          </>
        }
        actions={
          canUpdate && (
            <>
              {!project.isArchived && (
                <DropdownMenu
                  align="end"
                  trigger={({ toggle }) => (
                    <Button variant="outline" onClick={toggle}>
                      {t('changeStatus')}
                      <ChevronDown className="size-4" />
                    </Button>
                  )}
                  items={projectStatuses
                    .filter((status) => status !== project.status)
                    .map((status) => ({ key: status, label: te(`ProjectStatus.${status}`), onSelect: () => setPendingStatus(status) }))}
                />
              )}
              {!project.isArchived && (
                <ButtonLink to={`/projects/${id}/edit`} icon={<Pencil className="size-4" />}>
                  {t('common:actions.edit')}
                </ButtonLink>
              )}
              <DropdownMenu
                trigger={({ toggle }) => (
                  <Button variant="outline" size="icon" onClick={toggle} aria-label={t('common:actions.more')}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                )}
                items={[
                  { key: 'recalc', label: t('recalculate'), icon: <RefreshCcw className="size-4" />, onSelect: () => actions.recalculate.mutate(), hidden: project.isArchived },
                  { key: 'archive', label: t('common:actions.archive'), icon: <Archive className="size-4" />, onSelect: () => setConfirm('archive'), hidden: project.isArchived },
                  { key: 'restore', label: t('common:actions.restore'), icon: <ArchiveRestore className="size-4" />, onSelect: () => actions.archive.mutate(false), hidden: !project.isArchived },
                  { key: 'delete', label: t('common:actions.delete'), icon: <Trash2 className="size-4" />, tone: 'danger', dividerBefore: true, onSelect: () => setConfirm('delete'), hidden: !can(Permissions.Projects.Delete) },
                ]}
              />
            </>
          )
        }
      />
      <Card className="mb-6">
        <CardBody className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-sm font-medium text-muted">{t('fields.progress')}</span>
              <span className="num text-lg font-bold">{formatNumber(project.progressPercentage)}%</span>
            </div>
            <ProgressBar value={project.progressPercentage} tone={project.progressPercentage >= 100 ? 'success' : 'primary'} />
          </div>
          <div>
            <p className="text-sm text-muted">{t('fields.openTasks')}</p>
            <p className="num text-lg font-bold">{formatNumber(project.tasks.total - project.tasks.completed - project.tasks.cancelled)}</p>
          </div>
          <div>
            <p className="text-sm text-muted">{t('overdueTasks')}</p>
            <p className={`num text-lg font-bold ${project.tasks.overdue > 0 ? 'text-danger' : ''}`}>{formatNumber(project.tasks.overdue)}</p>
          </div>
        </CardBody>
      </Card>
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'overview' && <ProjectOverviewTab project={project} canViewFinancials />}
      {tab === 'tasks' && <ProjectTasksTab project={project} canCreate={can(Permissions.Tasks.Create)} />}
      {tab === 'team' && <ProjectTeamPanel project={project} canAssign={can(Permissions.Projects.AssignMembers) && !project.isArchived} />}
      {tab === 'milestones' && <MilestonesPanel projectId={id} milestones={project.milestones} canEdit={canUpdate && !project.isArchived} />}
      {tab === 'reports' && <ProjectReportsTab project={project} />}
      {tab === 'repositories' && <ProjectRepositoriesTab projectId={id} canManage={can(Permissions.Repositories.Manage)} />}
      {tab === 'documents' && (
        <Card>
          <CardBody>
            <AttachmentsPanel ownerType="Project" ownerId={id} canUpload={!project.isArchived} canManage={canUpdate} />
          </CardBody>
        </Card>
      )}
      {tab === 'activity' && <ProjectActivityTab projectId={id} />}
      <ConfirmDialog
        open={pendingStatus !== null}
        onClose={() => setPendingStatus(null)}
        onConfirm={() => pendingStatus && actions.changeStatus.mutate(pendingStatus, { onSuccess: () => setPendingStatus(null) })}
        loading={actions.changeStatus.isPending}
        tone="primary"
        title={t('changeStatus')}
        description={t('changeStatusConfirm', { status: pendingStatus ? te(`ProjectStatus.${pendingStatus}`) : '' })}
      />
      <ConfirmDialog
        open={confirm === 'archive'}
        onClose={() => setConfirm(null)}
        onConfirm={() => actions.archive.mutate(true, { onSuccess: () => setConfirm(null) })}
        loading={actions.archive.isPending}
        title={t('archiveTitle')}
        description={t('archiveConfirm', { name: project.name })}
        confirmLabel={t('common:actions.archive')}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={() => actions.remove.mutate(undefined, { onSuccess: () => navigate('/projects', { replace: true }) })}
        loading={actions.remove.isPending}
        title={t('deleteTitle')}
        description={t('deleteConfirm', { name: project.name })}
        confirmLabel={t('common:actions.delete')}
      />
    </div>
  )
}

export default ProjectDetailsPage
