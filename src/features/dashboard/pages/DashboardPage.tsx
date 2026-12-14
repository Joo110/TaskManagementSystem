import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Briefcase, CheckCircle2, Clock4, FolderKanban, FolderOpen, Hourglass, ListTodo, UserCheck, Users, UsersRound } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { StatCard } from '@/shared/components/StatCard'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { BarChartCard, DonutChart, LineChartCard, useChartPalette } from '@/shared/components/Charts'
import { useListState } from '@/shared/hooks/useListState'
import { DashboardFilters, toDashboardFilter, type FilterValues } from '@/features/dashboard/components/DashboardFilters'
import { ActiveProjectsCard, AlertsCard, RecentActivityCard, UpcomingDeadlinesCard, WorkloadTable } from '@/features/dashboard/components/DashboardSections'
import { useDashboardOverview, useDashboardWorkload, useDepartmentPerformance, useProjectProgress } from '@/features/dashboard/hooks/useDashboard'
import { useTaskCompletion, useTimeTrackingReport } from '@/features/reports/hooks/useReports'
import { TaskTable } from '@/features/tasks/components/TaskTable'
import { useTaskList } from '@/features/tasks/hooks/useTasks'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatDate, formatHours, formatNumber, formatChartDate } from '@/shared/utils/format'

const greetingKey = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'greeting.morning' : hour < 18 ? 'greeting.afternoon' : 'greeting.evening'
}

const DashboardPage = () => {
  const { t } = useTranslation('dashboard')
  const { t: te } = useTranslation('enums')
  const { can } = usePermissions()
  const user = useCurrentUser()
  const palette = useChartPalette()
  const canReports = can(Permissions.Reports.View)
  const list = useListState<FilterValues>({})
  const values = list.state.filters
  const filter = useMemo(() => toDashboardFilter(values), [values])
  const activeCount = [values.departmentId, values.teamId, values.projectId, values.employeeId].filter(Boolean).length + (values.range && values.range !== '30' ? 1 : 0)

  const overview = useDashboardOverview(filter)
  const workload = useDashboardWorkload(filter)
  const projects = useProjectProgress(filter)
  const departments = useDepartmentPerformance(filter, canReports)
  const completion = useTaskCompletion(filter, canReports)
  const timeTracking = useTimeTrackingReport(filter, canReports)
  const recentTasks = useTaskList({ pageNumber: 1, pageSize: 6, sortBy: 'createdAt', sortDirection: 'Desc', projectId: filter.projectId, departmentId: filter.departmentId, teamId: filter.teamId, assigneeId: filter.employeeId }, can(Permissions.Tasks.View))

  const data = overview.data
  const delayed = (projects.data ?? []).filter((project) => project.isBehindSchedule).length
  const available = (workload.data ?? []).filter((employee) => employee.openTasks === 0).length
  const pending = data ? data.tasks.toDo + data.tasks.inProgress + data.tasks.inReview + data.tasks.testing + data.tasks.blocked : undefined

  const projectDistribution = data
    ? [
        { key: 'Planning', label: te('ProjectStatus.Planning'), value: data.projects.planning, color: palette.series[2] },
        { key: 'Active', label: te('ProjectStatus.Active'), value: data.projects.active, color: palette.series[0] },
        { key: 'OnHold', label: te('ProjectStatus.OnHold'), value: data.projects.onHold, color: palette.series[3] },
        { key: 'Completed', label: te('ProjectStatus.Completed'), value: data.projects.completed, color: palette.series[4] },
        { key: 'Cancelled', label: te('ProjectStatus.Cancelled'), value: data.projects.cancelled, color: palette.series[6] },
      ]
    : []
  const taskDistribution = data
    ? [
        { key: 'ToDo', label: te('WorkTaskStatus.ToDo'), value: data.tasks.toDo, color: palette.series[6] },
        { key: 'InProgress', label: te('WorkTaskStatus.InProgress'), value: data.tasks.inProgress, color: palette.series[2] },
        { key: 'InReview', label: te('WorkTaskStatus.InReview'), value: data.tasks.inReview, color: palette.series[0] },
        { key: 'Testing', label: te('WorkTaskStatus.Testing'), value: data.tasks.testing, color: palette.series[1] },
        { key: 'Completed', label: te('WorkTaskStatus.Completed'), value: data.tasks.completed, color: palette.series[4] },
        { key: 'Blocked', label: te('WorkTaskStatus.Blocked'), value: data.tasks.blocked, color: palette.series[5] },
      ]
    : []

  if (overview.error && !data) return <ErrorState error={overview.error} onRetry={() => void overview.refetch()} />

  return (
    <div>
      <PageHeader
        title={t(greetingKey(), { name: user?.fullName?.split(' ')[0] ?? '' })}
        description={data ? t('subtitle', { from: formatDate(data.from), to: formatDate(data.to) }) : t('subtitleLoading')}
      />
      <DashboardFilters values={values} onChange={(changes) => list.setFilters(changes)} onReset={list.reset} activeCount={activeCount} />
      <section aria-label={t('sections.kpis')} className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        <StatCard label={t('kpi.totalEmployees')} value={formatNumber(data?.employees.total)} icon={<Users className="size-5" />} loading={overview.isLoading} to="/employees" hint={t('kpi.activeOf', { active: formatNumber(data?.employees.active) })} />
        <StatCard label={t('kpi.activeEmployees')} value={formatNumber(data?.employees.active)} icon={<UserCheck className="size-5" />} tone="success" loading={overview.isLoading} />
        <StatCard label={t('kpi.availableEmployees')} value={formatNumber(available)} icon={<UsersRound className="size-5" />} tone="accent" loading={workload.isLoading} hint={t('kpi.availableHint')} />
        <StatCard label={t('kpi.totalProjects')} value={formatNumber(data?.projects.total)} icon={<Briefcase className="size-5" />} tone="info" loading={overview.isLoading} to="/projects" />
        <StatCard label={t('kpi.activeProjects')} value={formatNumber(data?.projects.active)} icon={<FolderOpen className="size-5" />} loading={overview.isLoading} />
        <StatCard label={t('kpi.completedProjects')} value={formatNumber(data?.projects.completed)} icon={<FolderKanban className="size-5" />} tone="success" loading={overview.isLoading} />
        <StatCard label={t('kpi.delayedProjects')} value={formatNumber(delayed)} icon={<Clock4 className="size-5" />} tone={delayed > 0 ? 'warning' : 'neutral'} loading={projects.isLoading} />
        <StatCard label={t('kpi.totalTasks')} value={formatNumber(data?.tasks.total)} icon={<ListTodo className="size-5" />} tone="info" loading={overview.isLoading} to="/tasks" hint={data ? t('kpi.createdInPeriod', { count: data.tasks.createdInPeriod }) : undefined} />
        <StatCard label={t('kpi.completedTasks')} value={formatNumber(data?.tasks.completed)} icon={<CheckCircle2 className="size-5" />} tone="success" loading={overview.isLoading} hint={data ? t('kpi.completedInPeriod', { count: data.tasks.completedInPeriod }) : undefined} />
        <StatCard label={t('kpi.pendingTasks')} value={formatNumber(pending)} icon={<Hourglass className="size-5" />} tone="primary" loading={overview.isLoading} />
        <StatCard label={t('kpi.overdueTasks')} value={formatNumber(data?.tasks.overdue)} icon={<AlertTriangle className="size-5" />} tone={data && data.tasks.overdue > 0 ? 'danger' : 'neutral'} loading={overview.isLoading} to="/tasks?scope=overdue" />
        {data?.attendance && <StatCard label={t('kpi.checkedInToday')} value={`${formatNumber(data.attendance.checkedIn)} / ${formatNumber(data.attendance.activeEmployees)}`} icon={<UserCheck className="size-5" />} tone="accent" to="/attendance" hint={t('kpi.lateToday', { count: data.attendance.late })} />}
      </section>

      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AlertsCard overview={data} projects={projects.data} />
        </div>
        <Card>
          <CardHeader title={t('charts.attendance')} />
          <CardBody>
            {!data ? (
              <SkeletonLines lines={4} />
            ) : data.attendance ? (
              <DonutChart
                height={180}
                centerValue={formatNumber(data.attendance.activeEmployees)}
                centerLabel={t('charts.activeEmployees')}
                data={[
                  { key: 'present', label: t('charts.onTime'), value: Math.max(0, data.attendance.checkedIn - data.attendance.late), color: palette.series[4] },
                  { key: 'late', label: t('charts.late'), value: data.attendance.late, color: palette.series[3] },
                  { key: 'leave', label: t('charts.onLeave'), value: data.attendance.onLeave, color: palette.series[2] },
                  { key: 'absent', label: t('charts.notCheckedIn'), value: Math.max(0, data.attendance.activeEmployees - data.attendance.checkedIn - data.attendance.onLeave), color: palette.series[6] },
                ]}
              />
            ) : (
              <EmptyState compact title={t('empty.attendance')} />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t('charts.projectStatus')} />
          <CardBody>{!data ? <SkeletonLines lines={5} /> : data.projects.total === 0 ? <EmptyState compact title={t('empty.projects')} /> : <DonutChart data={projectDistribution} centerValue={formatNumber(data.projects.total)} centerLabel={t('charts.projects')} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title={t('charts.taskStatus')} />
          <CardBody>{!data ? <SkeletonLines lines={5} /> : data.tasks.total === 0 ? <EmptyState compact title={t('empty.tasks')} /> : <DonutChart data={taskDistribution} centerValue={formatNumber(data.tasks.total)} centerLabel={t('charts.tasks')} />}</CardBody>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        {canReports && (
          <Card>
            <CardHeader title={t('charts.completionTrend')} description={t('charts.completionTrendHint')} />
            <CardBody>
              {completion.isLoading ? (
                <SkeletonLines lines={6} />
              ) : !completion.data || completion.data.length === 0 ? (
                <EmptyState compact title={t('empty.trend')} />
              ) : (
                <LineChartCard
                  data={completion.data}
                  xKey="date"
                  xFormatter={formatChartDate}
                  series={[
                    { key: 'created', label: t('charts.created'), color: palette.series[2] },
                    { key: 'completed', label: t('charts.completed'), color: palette.series[4] },
                  ]}
                />
              )}
            </CardBody>
          </Card>
        )}
        <Card>
          <CardHeader title={t('charts.projectProgress')} description={t('charts.projectProgressHint')} />
          <CardBody>
            {projects.isLoading ? (
              <SkeletonLines lines={6} />
            ) : !projects.data || projects.data.length === 0 ? (
              <EmptyState compact title={t('empty.projects')} />
            ) : (
              <BarChartCard data={projects.data.slice(0, 8).map((project) => ({ name: project.code, progress: project.progressPercentage }))} xKey="name" layout="vertical" height={Math.max(220, Math.min(8, projects.data.length) * 38)} series={[{ key: 'progress', label: t('charts.progress') }]} valueFormatter={(value) => `${formatNumber(value)}%`} />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title={t('charts.workload')} description={t('charts.workloadHint')} />
          <CardBody>
            {workload.isLoading ? (
              <SkeletonLines lines={6} />
            ) : !workload.data || workload.data.length === 0 ? (
              <EmptyState compact title={t('empty.workload')} />
            ) : (
              <BarChartCard
                data={[...workload.data].sort((a, b) => b.openTasks - a.openTasks).slice(0, 10).map((employee) => ({ name: employee.fullName, inProgress: employee.inProgressTasks, review: employee.inReviewTasks + employee.testingTasks, toDo: employee.toDoTasks, blocked: employee.blockedTasks }))}
                xKey="name"
                layout="vertical"
                height={Math.max(240, Math.min(10, workload.data.length) * 36)}
                series={[
                  { key: 'toDo', label: te('WorkTaskStatus.ToDo'), stackId: 'w', color: palette.series[6] },
                  { key: 'inProgress', label: te('WorkTaskStatus.InProgress'), stackId: 'w', color: palette.series[2] },
                  { key: 'review', label: t('charts.reviewTesting'), stackId: 'w', color: palette.series[0] },
                  { key: 'blocked', label: te('WorkTaskStatus.Blocked'), stackId: 'w', color: palette.series[5] },
                ]}
              />
            )}
          </CardBody>
        </Card>
        {canReports && (
          <Card>
            <CardHeader title={t('charts.departments')} description={t('charts.departmentsHint')} />
            <CardBody>
              {departments.isLoading ? (
                <SkeletonLines lines={6} />
              ) : !departments.data || departments.data.length === 0 ? (
                <EmptyState compact title={t('empty.departments')} />
              ) : (
                <BarChartCard
                  data={departments.data.map((department) => ({ name: department.name, completed: department.completedInPeriod, open: department.openTasks, overdue: department.overdueTasks }))}
                  xKey="name"
                  series={[
                    { key: 'completed', label: t('charts.completed'), color: palette.series[4] },
                    { key: 'open', label: t('charts.open'), color: palette.series[2] },
                    { key: 'overdue', label: t('charts.overdue'), color: palette.series[5] },
                  ]}
                />
              )}
            </CardBody>
          </Card>
        )}
        {canReports && (
          <Card className="xl:col-span-2">
            <CardHeader title={t('charts.time')} description={t('charts.timeHint')} />
            <CardBody>
              {timeTracking.isLoading ? (
                <SkeletonLines lines={6} />
              ) : !timeTracking.data || timeTracking.data.length === 0 ? (
                <EmptyState compact title={t('empty.time')} />
              ) : (
                <BarChartCard
                  data={[...timeTracking.data].sort((a, b) => b.totalHours - a.totalHours).slice(0, 12).map((row) => ({ name: row.employeeName, timer: row.timerHours, manual: row.manualHours }))}
                  xKey="name"
                  valueFormatter={formatHours}
                  series={[
                    { key: 'timer', label: te('TimeEntrySource.Timer'), stackId: 't', color: palette.series[1] },
                    { key: 'manual', label: te('TimeEntrySource.Manual'), stackId: 't', color: palette.series[3] },
                  ]}
                />
              )}
            </CardBody>
          </Card>
        )}
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <UpcomingDeadlinesCard filter={filter} />
        <ActiveProjectsCard projects={projects.data} loading={projects.isLoading} />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <WorkloadTable workload={workload.data} loading={workload.isLoading} />
        <RecentActivityCard />
      </div>
      {can(Permissions.Tasks.View) && (
        <Card>
          <CardHeader title={t('sections.recentTasks')} />
          <TaskTable data={recentTasks.data?.items} loading={recentTasks.isLoading} error={recentTasks.error} onRetry={() => void recentTasks.refetch()} />
        </Card>
      )}
    </div>
  )
}

export default DashboardPage
