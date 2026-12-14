import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Banknote, Clock, GitBranch, Hourglass, Plus, TrendingUp, Wallet } from 'lucide-react'
import { ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { DescriptionList, EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { StatCard } from '@/shared/components/StatCard'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Input, Select } from '@/shared/components/Inputs'
import { SegmentedControl } from '@/shared/components/Tabs'
import { DataTable } from '@/shared/components/DataTable'
import { BarChartCard, DonutChart, useChartPalette } from '@/shared/components/Charts'
import { TaskTable } from '@/features/tasks/components/TaskTable'
import { ActivityFeed } from '@/features/activity-logs/components/ActivityFeed'
import { useProjectFinancials, useProjectHistory, useProjectOverdueTasks, useProjectTasks, useProjectTimeSummary } from '@/features/projects/hooks/useProjects'
import { useRepositoryList } from '@/features/repositories/hooks/useRepositories'
import { taskStatuses, type WorkTaskStatus } from '@/shared/constants/enums'
import type { ProjectDetails } from '@/features/projects/types'
import { addDays, formatCurrency, formatDate, formatDateTime, formatHours, formatNumber, formatPercent, todayDateOnly, toDateOnly, formatChartDate } from '@/shared/utils/format'

export const ProjectOverviewTab = ({ project, canViewFinancials }: { project: ProjectDetails; canViewFinancials: boolean }) => {
  const { t } = useTranslation('projects')
  const { t: te } = useTranslation('enums')
  const palette = useChartPalette()
  const summary = project.tasks
  const financials = useProjectFinancials(project.id, canViewFinancials)
  const statusData = [
    { key: 'ToDo', label: te('WorkTaskStatus.ToDo'), value: summary.toDo, color: palette.series[6] },
    { key: 'InProgress', label: te('WorkTaskStatus.InProgress'), value: summary.inProgress, color: palette.series[2] },
    { key: 'InReview', label: te('WorkTaskStatus.InReview'), value: summary.inReview, color: palette.series[0] },
    { key: 'Testing', label: te('WorkTaskStatus.Testing'), value: summary.testing, color: palette.series[1] },
    { key: 'Completed', label: te('WorkTaskStatus.Completed'), value: summary.completed, color: palette.series[4] },
    { key: 'Blocked', label: te('WorkTaskStatus.Blocked'), value: summary.blocked, color: palette.series[5] },
  ]
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card>
          <CardHeader title={t('sections.details')} />
          <CardBody>
            {project.description && <p className="mb-5 text-sm leading-relaxed whitespace-pre-wrap text-foreground">{project.description}</p>}
            <DescriptionList
              items={[
                { label: t('fields.client'), value: project.clientId ? <Link to={`/clients/${project.clientId}`} className="text-primary hover:underline">{project.clientName}</Link> : '—' },
                { label: t('fields.department'), value: project.departmentId ? <Link to={`/departments/${project.departmentId}`} className="text-primary hover:underline">{project.departmentName}</Link> : '—' },
                { label: t('fields.manager'), value: project.managerId ? <Link to={`/employees/${project.managerId}`} className="text-primary hover:underline">{project.managerName}</Link> : '—' },
                { label: t('fields.priority'), value: <StatusBadge type="Priority" value={project.priority} dot={false} /> },
                { label: t('fields.startDate'), value: formatDate(project.startDate, 'long') },
                { label: t('fields.expectedEndDate'), value: formatDate(project.expectedEndDate, 'long') },
                { label: t('fields.actualEndDate'), value: formatDate(project.actualEndDate, 'long'), hidden: !project.actualEndDate },
                { label: t('fields.createdBy'), value: `${project.createdByName} · ${formatDateTime(project.createdAt)}` },
                { label: t('fields.notes'), value: <span className="whitespace-pre-wrap">{project.notes ?? '—'}</span>, wide: true, hidden: !project.notes },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={t('sections.taskBreakdown')} description={t('taskTotals', { total: summary.total, overdue: summary.overdue })} />
          <CardBody>{summary.total === 0 ? <EmptyState compact title={t('noTasks')} /> : <DonutChart data={statusData} centerValue={formatNumber(summary.total)} centerLabel={t('tasksLabel')} />}</CardBody>
        </Card>
      </div>
      <div className="space-y-6">
        <Card>
          <CardBody>
            <p className="text-sm font-medium text-muted">{t('fields.progress')}</p>
            <p className="num mt-1 text-3xl font-bold">{formatNumber(project.progressPercentage)}%</p>
            <ProgressBar value={project.progressPercentage} className="mt-3" tone={project.progressPercentage >= 100 ? 'success' : 'primary'} />
            <p className="mt-2 text-2xs text-subtle">{t('progressFormula')}</p>
          </CardBody>
        </Card>
        {canViewFinancials && (
          <Card>
            <CardHeader title={t('sections.financials')} icon={<Wallet className="size-4" />} />
            <CardBody>
              {financials.isLoading ? (
                <SkeletonLines lines={4} />
              ) : financials.error ? (
                <ErrorState error={financials.error} compact />
              ) : financials.data ? (
                <div className="space-y-4">
                  <DescriptionList
                    items={[
                      { label: t('fields.budget'), value: <span className="num font-semibold">{formatCurrency(financials.data.budget)}</span> },
                      { label: t('fields.actualCost'), value: <span className={`num font-semibold ${financials.data.isOverBudget ? 'text-danger' : ''}`}>{formatCurrency(financials.data.actualCost)}</span> },
                      { label: t('financials.remaining'), value: <span className="num">{formatCurrency(financials.data.remainingBudget)}</span> },
                      { label: t('fields.estimatedCost'), value: <span className="num">{formatCurrency(financials.data.estimatedCost)}</span> },
                    ]}
                  />
                  {financials.data.budgetUtilizationPercentage !== null && (
                    <div>
                      <div className="mb-1 flex justify-between text-2xs text-muted">
                        <span>{t('financials.utilization')}</span>
                        <span className="num">{formatPercent(financials.data.budgetUtilizationPercentage)}</span>
                      </div>
                      <ProgressBar value={financials.data.budgetUtilizationPercentage} tone={financials.data.isOverBudget ? 'danger' : financials.data.budgetUtilizationPercentage > 85 ? 'warning' : 'success'} />
                    </div>
                  )}
                  {financials.data.isOverBudget && (
                    <p className="flex items-center gap-1.5 text-sm font-medium text-danger">
                      <AlertTriangle className="size-4" />
                      {t('financials.overBudget')}
                    </p>
                  )}
                </div>
              ) : null}
            </CardBody>
          </Card>
        )}
        <Card>
          <CardHeader title={t('milestones.title')} />
          <CardBody>
            {project.milestones.length === 0 ? (
              <p className="text-sm text-subtle">{t('milestones.empty')}</p>
            ) : (
              <ul className="space-y-2.5">
                {[...project.milestones]
                  .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
                  .slice(0, 5)
                  .map((milestone) => (
                    <li key={milestone.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className={milestone.isCompleted ? 'text-muted line-through' : ''}>{milestone.title}</span>
                      <span className={`whitespace-nowrap text-2xs ${!milestone.isCompleted && milestone.dueDate < todayDateOnly() ? 'font-semibold text-danger' : 'text-muted'}`}>{formatDate(milestone.dueDate)}</span>
                    </li>
                  ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

export const ProjectTasksTab = ({ project, canCreate }: { project: ProjectDetails; canCreate: boolean }) => {
  const { t } = useTranslation('projects')
  const { t: te } = useTranslation('enums')
  const [view, setView] = useState<'all' | 'overdue'>('all')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const query = { pageNumber: page, pageSize: 20, topLevelOnly: true, statuses: status ? [status as WorkTaskStatus] : undefined, sortBy: 'number', sortDirection: 'Desc' as const }
  const all = useProjectTasks(project.id, query, view === 'all')
  const overdue = useProjectOverdueTasks(project.id, { pageNumber: page, pageSize: 20 }, view === 'overdue')
  const active = view === 'all' ? all : overdue
  return (
    <Card>
      <CardHeader
        title={t('tabs.tasks')}
        actions={
          <>
            <SegmentedControl size="sm" value={view} onChange={(value) => { setView(value); setPage(1) }} options={[{ value: 'all', label: t('tasks.all') }, { value: 'overdue', label: t('tasks.overdue', { count: project.tasks.overdue }) }]} />
            {view === 'all' && (
              <div className="w-40">
                <Select aria-label={t('fields.status')} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }} placeholder={t('common:states.all')} options={taskStatuses.map((value) => ({ value, label: te(`WorkTaskStatus.${value}`) }))} />
              </div>
            )}
            {canCreate && !project.isArchived && (
              <ButtonLink to={`/tasks/new?projectId=${project.id}`} size="sm" icon={<Plus className="size-4" />}>
                {t('tasks.create')}
              </ButtonLink>
            )}
          </>
        }
      />
      <TaskTable data={active.data} loading={active.isLoading || active.isFetching} error={active.error} onRetry={() => void active.refetch()} onPageChange={setPage} hideProject />
    </Card>
  )
}

export const ProjectReportsTab = ({ project }: { project: ProjectDetails }) => {
  const { t } = useTranslation('projects')
  const [from, setFrom] = useState(toDateOnly(addDays(new Date(), -30)))
  const [to, setTo] = useState(todayDateOnly())
  const financials = useProjectFinancials(project.id)
  const time = useProjectTimeSummary(project.id, { from, to })
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('financials.estimatedHours')} value={formatHours(financials.data?.estimatedHours)} icon={<Hourglass className="size-5" />} tone="info" loading={financials.isLoading} />
        <StatCard label={t('financials.loggedHours')} value={formatHours(financials.data?.loggedHours)} icon={<Clock className="size-5" />} tone="accent" loading={financials.isLoading} />
        <StatCard label={t('fields.budget')} value={formatCurrency(financials.data?.budget)} icon={<Banknote className="size-5" />} loading={financials.isLoading} />
        <StatCard label={t('financials.utilization')} value={formatPercent(financials.data?.budgetUtilizationPercentage)} icon={<TrendingUp className="size-5" />} tone={financials.data?.isOverBudget ? 'danger' : 'success'} loading={financials.isLoading} />
      </div>
      <Card>
        <CardHeader
          title={t('reports.timeTitle')}
          description={time.data ? t('reports.totalHours', { hours: formatHours(time.data.totalHours) }) : undefined}
          actions={
            <>
              <Input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} aria-label={t('common:filters.from')} className="w-40" />
              <Input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} aria-label={t('common:filters.to')} className="w-40" />
            </>
          }
        />
        <CardBody>
          {time.isLoading ? (
            <SkeletonLines lines={6} />
          ) : time.error ? (
            <ErrorState error={time.error} onRetry={() => void time.refetch()} compact />
          ) : !time.data || time.data.totalMinutes === 0 ? (
            <EmptyState compact icon={<Clock className="size-5" />} title={t('reports.noTime')} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <BarChartCard data={time.data.byDay.map((day) => ({ date: day.date, hours: Math.round((day.totalMinutes / 60) * 10) / 10 }))} xKey="date" xFormatter={formatChartDate} series={[{ key: 'hours', label: t('reports.hours') }]} valueFormatter={formatHours} />
              <div>
                <h4 className="mb-3 text-sm font-semibold">{t('reports.byTask')}</h4>
                <ul className="space-y-2.5">
                  {time.data.byTask.slice(0, 10).map((row) => (
                    <li key={row.key} className="flex items-center justify-between gap-3 text-sm">
                      <Link to={`/tasks/${row.key}`} className="truncate hover:text-primary">{row.name}</Link>
                      <span className="num font-semibold">{formatHours(row.totalHours)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export const ProjectRepositoriesTab = ({ projectId, canManage }: { projectId: string; canManage: boolean }) => {
  const { t } = useTranslation('projects')
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useRepositoryList({ projectId, pageSize: 50, pageNumber: 1 })
  return (
    <Card>
      <CardHeader title={t('tabs.repositories')} actions={canManage && <ButtonLink to={`/repositories?link=1&projectId=${projectId}`} size="sm" variant="outline" icon={<GitBranch className="size-4" />}>{t('linkRepository')}</ButtonLink>} />
      <DataTable
        rows={data?.items}
        rowKey={(row) => row.id}
        loading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        onRowClick={(row) => navigate(`/repositories/${row.id}`)}
        empty={<EmptyState compact icon={<GitBranch className="size-5" />} title={t('noRepositories')} />}
        columns={[
          { key: 'name', header: t('repositories:fields.name'), cell: (row) => <div><p className="font-medium">{row.name}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.providerPath}</p></div> },
          { key: 'provider', header: t('repositories:fields.provider'), cell: (row) => row.provider },
          { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="RepositoryConnectionStatus" value={row.connectionStatus} /> },
          { key: 'synced', header: t('repositories:fields.lastSynced'), cell: (row) => formatDateTime(row.lastSyncedAt), hideBelow: 'md' },
        ]}
      />
    </Card>
  )
}

export const ProjectActivityTab = ({ projectId }: { projectId: string }) => {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useProjectHistory(projectId, { pageNumber: page, pageSize: 15 })
  return (
    <Card>
      <CardBody>
        <ActivityFeed data={data} isLoading={isLoading} error={error} onRetry={() => void refetch()} onPageChange={setPage} />
      </CardBody>
    </Card>
  )
}
