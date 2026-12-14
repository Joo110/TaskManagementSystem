import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, CalendarClock, ClipboardCheck, FolderClock, ShieldAlert, Sparkles } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { AvatarWithName } from '@/shared/components/Avatar'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { DueDate, PriorityLabel, TaskKey } from '@/features/tasks/components/TaskBadges'
import { actionTone } from '@/features/activity-logs/components/ActivityFeed'
import { useRecentActivity, useUpcomingDeadlines } from '@/features/dashboard/hooks/useDashboard'
import type { DashboardFilter, DashboardOverview, ProjectProgressItem } from '@/features/dashboard/types'
import type { EmployeeWorkload } from '@/features/employees/types'
import { entityRoute } from '@/shared/utils/entityRoutes'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatDate, formatHours, formatNumber, formatRelative } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

export const UpcomingDeadlinesCard = ({ filter }: { filter: DashboardFilter }) => {
  const { t } = useTranslation('dashboard')
  const { data, isLoading, error, refetch } = useUpcomingDeadlines(filter, 14)
  return (
    <Card className="flex flex-col">
      <CardHeader title={t('sections.deadlines')} description={t('sections.deadlinesHint')} icon={<CalendarClock className="size-4" />} />
      <div className="flex-1">
        {isLoading ? (
          <CardBody><SkeletonLines lines={5} /></CardBody>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.length === 0 ? (
          <EmptyState compact title={t('empty.deadlines')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.slice(0, 7).map((item) => (
              <li key={item.taskId}>
                <Link to={`/tasks/${item.taskId}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <TaskKey value={item.key} />
                      <PriorityLabel priority={item.priority} compact />
                    </div>
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="truncate text-2xs text-muted">{item.projectName} · {item.assigneeName ?? t('common:states.unassigned')}</p>
                  </div>
                  <span className="text-2xs">
                    <DueDate value={item.dueDate} overdue={Date.parse(item.dueDate) < Date.now()} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

export const RecentActivityCard = () => {
  const { t } = useTranslation('dashboard')
  const canViewLogs = useCan(Permissions.ActivityLogs.View)
  const { data, isLoading, error, refetch } = useRecentActivity(12)
  return (
    <Card className="flex flex-col">
      <CardHeader title={canViewLogs ? t('sections.activity') : t('sections.myActivity')} icon={<Sparkles className="size-4" />} actions={canViewLogs && <Link to="/activity-logs" className="text-sm font-medium text-primary hover:underline">{t('viewAll')}</Link>} />
      <div className="flex-1">
        {isLoading ? (
          <CardBody><SkeletonLines lines={6} /></CardBody>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.length === 0 ? (
          <EmptyState compact title={t('empty.activity')} />
        ) : (
          <ul className="divide-y divide-border">
            {data.slice(0, 8).map((log) => {
              const route = entityRoute(log.entityType, log.entityId)
              const content = (
                <>
                  <Badge tone={actionTone(log.action)}>{log.action}</Badge>
                  <span className="min-w-0 flex-1 truncate text-sm">{log.description ?? log.entityType}</span>
                  <span className="text-2xs whitespace-nowrap text-subtle">{formatRelative(log.occurredAt)}</span>
                </>
              )
              return (
                <li key={log.id}>
                  {route ? (
                    <Link to={route} className="flex items-center gap-3 px-5 py-2.5 hover:bg-surface-2">{content}</Link>
                  ) : (
                    <div className="flex items-center gap-3 px-5 py-2.5">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Card>
  )
}

export const AlertsCard = ({ overview, projects }: { overview: DashboardOverview | undefined; projects: ProjectProgressItem[] | undefined }) => {
  const { t } = useTranslation('dashboard')
  const delayed = (projects ?? []).filter((project) => project.isBehindSchedule).length
  const alerts = overview
    ? [
        { key: 'overdue', show: overview.tasks.overdue > 0, tone: 'danger' as const, icon: AlertTriangle, text: t('alerts.overdue', { count: overview.tasks.overdue }), to: '/tasks?scope=overdue' },
        { key: 'sla', show: Boolean(overview.support && overview.support.slaBreached > 0), tone: 'danger' as const, icon: ShieldAlert, text: t('alerts.sla', { count: overview.support?.slaBreached ?? 0 }), to: '/support?scope=breached' },
        { key: 'delayed', show: delayed > 0, tone: 'warning' as const, icon: FolderClock, text: t('alerts.delayed', { count: delayed }), to: '/projects' },
        { key: 'blocked', show: overview.tasks.blocked > 0, tone: 'warning' as const, icon: AlertTriangle, text: t('alerts.blocked', { count: overview.tasks.blocked }), to: '/tasks?scope=blocked' },
        { key: 'review', show: overview.tasks.pendingReview > 0, tone: 'info' as const, icon: ClipboardCheck, text: t('alerts.review', { count: overview.tasks.pendingReview }), to: '/tasks?scope=review' },
        { key: 'unassigned', show: Boolean(overview.support && overview.support.unassigned > 0), tone: 'info' as const, icon: ShieldAlert, text: t('alerts.unassigned', { count: overview.support?.unassigned ?? 0 }), to: '/support' },
      ].filter((alert) => alert.show)
    : []
  const tones = { danger: 'bg-danger-soft text-danger', warning: 'bg-warning-soft text-warning', info: 'bg-info-soft text-info' }
  return (
    <Card>
      <CardHeader title={t('sections.alerts')} icon={<AlertTriangle className="size-4" />} />
      <CardBody>
        {!overview ? (
          <SkeletonLines lines={3} />
        ) : alerts.length === 0 ? (
          <EmptyState compact title={t('empty.alerts')} description={t('empty.alertsHint')} />
        ) : (
          <ul className="space-y-2">
            {alerts.map((alert) => (
              <li key={alert.key}>
                <Link to={alert.to} className={cn('flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-opacity hover:opacity-85', tones[alert.tone])}>
                  <alert.icon className="size-4 shrink-0" />
                  {alert.text}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

export const ActiveProjectsCard = ({ projects, loading }: { projects: ProjectProgressItem[] | undefined; loading: boolean }) => {
  const { t } = useTranslation('dashboard')
  return (
    <Card>
      <CardHeader title={t('sections.activeProjects')} actions={<Link to="/projects" className="text-sm font-medium text-primary hover:underline">{t('viewAll')}</Link>} />
      {loading ? (
        <CardBody><SkeletonLines lines={5} /></CardBody>
      ) : !projects || projects.length === 0 ? (
        <EmptyState compact title={t('empty.projects')} />
      ) : (
        <ul className="divide-y divide-border">
          {projects.slice(0, 6).map((project) => (
            <li key={project.projectId}>
              <Link to={`/projects/${project.projectId}`} className="block px-5 py-3.5 hover:bg-surface-2">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{project.name}</p>
                    <p className="text-2xs text-muted">
                      <span className="font-mono" dir="ltr">{project.code}</span> · {t('projectMeta', { open: project.openTasks, due: formatDate(project.expectedEndDate) })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {project.isBehindSchedule && <Badge tone="warning">{t('behind')}</Badge>}
                    <StatusBadge type="ProjectStatus" value={project.status} />
                  </div>
                </div>
                <ProgressBar value={project.progressPercentage} showLabel tone={project.isBehindSchedule ? 'warning' : 'primary'} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export const WorkloadTable = ({ workload, loading }: { workload: EmployeeWorkload[] | undefined; loading: boolean }) => {
  const { t } = useTranslation('dashboard')
  const rows = [...(workload ?? [])].sort((a, b) => b.openTasks - a.openTasks).slice(0, 8)
  return (
    <Card>
      <CardHeader title={t('sections.workloadTable')} />
      {loading ? (
        <CardBody><SkeletonLines lines={6} /></CardBody>
      ) : rows.length === 0 ? (
        <EmptyState compact title={t('empty.workload')} />
      ) : (
        <div className="relative scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-surface-2 text-2xs text-muted">
              <tr>
                <th className="px-5 py-2.5 text-start font-semibold">{t('workload.employee')}</th>
                <th className="px-3 py-2.5 text-center font-semibold">{t('workload.open')}</th>
                <th className="px-3 py-2.5 text-center font-semibold">{t('workload.inProgress')}</th>
                <th className="px-3 py-2.5 text-center font-semibold">{t('workload.overdue')}</th>
                <th className="px-5 py-2.5 text-end font-semibold">{t('workload.estimated')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.employeeId} className="border-t border-border">
                  <td className="px-5 py-2.5">
                    <Link to={`/employees/${row.employeeId}`}>
                      <AvatarWithName name={row.fullName} size="xs" />
                    </Link>
                  </td>
                  <td className="num px-3 py-2.5 text-center font-semibold">{formatNumber(row.openTasks)}</td>
                  <td className="num px-3 py-2.5 text-center">{formatNumber(row.inProgressTasks)}</td>
                  <td className={cn('num px-3 py-2.5 text-center', row.overdueTasks > 0 && 'font-semibold text-danger')}>{formatNumber(row.overdueTasks)}</td>
                  <td className="num px-5 py-2.5 text-end">{formatHours(row.estimatedOpenHours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
