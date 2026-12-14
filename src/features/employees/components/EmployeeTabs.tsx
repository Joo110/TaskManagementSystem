import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Ban, CalendarCheck, CheckCircle2, Clock, FolderKanban, Hourglass, ListTodo, TimerReset } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { DataTable } from '@/shared/components/DataTable'
import { DescriptionList, EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { StatCard } from '@/shared/components/StatCard'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { Input } from '@/shared/components/Inputs'
import { SegmentedControl } from '@/shared/components/Tabs'
import { BarChartCard } from '@/shared/components/Charts'
import { TaskTable } from '@/features/tasks/components/TaskTable'
import { TaskKey } from '@/features/tasks/components/TaskBadges'
import { ActivityFeed } from '@/features/activity-logs/components/ActivityFeed'
import {
  useEmployeeActivity, useEmployeeAttendanceSummary, useEmployeeProjects, useEmployeeTasks, useEmployeeTimeSummary, useEmployeeWorkHistory, useEmployeeWorkload,
} from '@/features/employees/hooks/useEmployees'
import type { EmployeeDetails } from '@/features/employees/types'
import type { TimesheetPeriod } from '@/features/time-tracking/types'
import { formatDate, formatHours, formatNumber, todayDateOnly, toDateOnly, formatChartDate } from '@/shared/utils/format'

export const EmployeeOverview = ({ employee, canViewSensitive }: { employee: EmployeeDetails; canViewSensitive: boolean }) => {
  const { t } = useTranslation('employees')
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader title={t('sections.profile')} />
        <CardBody>
          <DescriptionList
            items={[
              { label: t('fields.department'), value: employee.departmentId ? <Link className="text-primary hover:underline" to={`/departments/${employee.departmentId}`}>{employee.departmentName}</Link> : '—' },
              { label: t('fields.team'), value: employee.teamId ? <Link className="text-primary hover:underline" to={`/teams/${employee.teamId}`}>{employee.teamName}</Link> : '—' },
              { label: t('fields.manager'), value: employee.managerId ? <Link className="text-primary hover:underline" to={`/employees/${employee.managerId}`}>{employee.managerName}</Link> : '—' },
              { label: t('fields.joiningDate'), value: formatDate(employee.joiningDate, 'long') },
              { label: t('fields.specialization'), value: employee.specialization ?? '—' },
              { label: t('fields.userAccount'), value: employee.hasUserAccount ? <Badge tone="success">{t('hasAccount')}</Badge> : <Badge>{t('noAccount')}</Badge> },
              { label: t('fields.deactivatedAt'), value: formatDate(employee.deactivatedAt), hidden: !employee.deactivatedAt },
              { label: t('fields.notes'), value: canViewSensitive ? <span className="whitespace-pre-wrap">{employee.notes ?? '—'}</span> : t('sensitiveHidden'), wide: true },
            ]}
          />
        </CardBody>
      </Card>
      <EmployeeWorkloadCards employeeId={employee.id} compact />
    </div>
  )
}

export const EmployeeWorkloadCards = ({ employeeId, compact = false }: { employeeId: string; compact?: boolean }) => {
  const { t } = useTranslation('employees')
  const { data, isLoading, error, refetch } = useEmployeeWorkload(employeeId)
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} compact />
  const statusData = data
    ? [
        { status: t('workload.toDo'), count: data.toDoTasks },
        { status: t('workload.inProgress'), count: data.inProgressTasks },
        { status: t('workload.inReview'), count: data.inReviewTasks },
        { status: t('workload.testing'), count: data.testingTasks },
        { status: t('workload.blocked'), count: data.blockedTasks },
      ]
    : []
  return (
    <div className="space-y-4">
      <div className={compact ? 'grid grid-cols-2 gap-4' : 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4'}>
        <StatCard label={t('workload.open')} value={formatNumber(data?.openTasks)} icon={<ListTodo className="size-5" />} loading={isLoading} />
        <StatCard label={t('workload.overdue')} value={formatNumber(data?.overdueTasks)} icon={<AlertTriangle className="size-5" />} tone={data && data.overdueTasks > 0 ? 'danger' : 'neutral'} loading={isLoading} />
        <StatCard label={t('workload.estimated')} value={formatHours(data?.estimatedOpenHours)} icon={<Hourglass className="size-5" />} tone="info" loading={isLoading} />
        <StatCard label={t('workload.projects')} value={formatNumber(data?.activeProjects)} icon={<FolderKanban className="size-5" />} tone="accent" loading={isLoading} />
      </div>
      {!compact && data && (
        <Card>
          <CardHeader title={t('workload.byStatus')} description={t('workload.logged', { hours: formatHours(data.loggedOpenHours) })} />
          <CardBody>
            {data.openTasks === 0 ? <EmptyState compact icon={<CheckCircle2 className="size-5" />} title={t('workload.none')} /> : <BarChartCard data={statusData} xKey="status" series={[{ key: 'count', label: t('workload.tasks') }]} height={260} />}
          </CardBody>
        </Card>
      )}
    </div>
  )
}

export const EmployeeProjectsTab = ({ employeeId }: { employeeId: string }) => {
  const { t } = useTranslation('employees')
  const { data, isLoading, error, refetch } = useEmployeeProjects(employeeId)
  return (
    <Card>
      <DataTable
        rows={data}
        rowKey={(row) => row.projectId}
        loading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        empty={<EmptyState compact icon={<FolderKanban className="size-5" />} title={t('projects.empty')} />}
        columns={[
          { key: 'name', header: t('projects.name'), cell: (row) => <Link to={`/projects/${row.projectId}`} className="font-medium hover:text-primary">{row.name}</Link> },
          { key: 'code', header: t('projects.code'), cell: (row) => <span className="font-mono text-2xs" dir="ltr">{row.code}</span> },
          { key: 'role', header: t('projects.role'), cell: (row) => (row.isProjectManager ? <Badge tone="primary">{t('projects.manager')}</Badge> : (row.role ?? '—')) },
          { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="ProjectStatus" value={row.status} /> },
          { key: 'joined', header: t('projects.joined'), cell: (row) => formatDate(row.joinedAt), hideBelow: 'md' },
        ]}
      />
    </Card>
  )
}

export const EmployeeTasksTab = ({ employeeId }: { employeeId: string }) => {
  const [page, setPage] = useState(1)
  const { data, isLoading, isFetching, error, refetch } = useEmployeeTasks(employeeId, { pageNumber: page, pageSize: 20, sortBy: 'dueDate', sortDirection: 'Asc' })
  return (
    <Card>
      <TaskTable data={data} loading={isLoading || isFetching} error={error} onRetry={() => void refetch()} onPageChange={setPage} hideAssignee />
    </Card>
  )
}

export const EmployeeHistoryTab = ({ employeeId }: { employeeId: string }) => {
  const { t } = useTranslation('employees')
  const [page, setPage] = useState(1)
  const { data, isLoading, isFetching, error, refetch } = useEmployeeWorkHistory(employeeId, { pageNumber: page, pageSize: 20 })
  return (
    <Card>
      <DataTable
        rows={data?.items}
        rowKey={(row) => row.taskId}
        loading={isLoading || isFetching}
        error={error}
        onRetry={() => void refetch()}
        page={data}
        onPageChange={setPage}
        empty={<EmptyState compact title={t('history.empty')} />}
        columns={[
          {
            key: 'task',
            header: t('history.task'),
            cell: (row) => (
              <Link to={`/tasks/${row.taskId}`} className="block max-w-sm hover:text-primary">
                <TaskKey value={row.taskKey} />
                <span className="block truncate font-medium">{row.title}</span>
              </Link>
            ),
          },
          { key: 'project', header: t('common:fields.project'), cell: (row) => row.projectName, hideBelow: 'lg' },
          { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="WorkTaskStatus" value={row.status} /> },
          { key: 'estimate', header: t('history.estimatedVsActual'), cell: (row) => <span className="num">{formatHours(row.estimatedHours)} / {formatHours(row.actualHours)}</span>, hideBelow: 'md' },
          { key: 'completed', header: t('history.completedAt'), cell: (row) => formatDate(row.completedAt) },
        ]}
      />
    </Card>
  )
}

export const EmployeeActivityTab = ({ employeeId }: { employeeId: string }) => {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useEmployeeActivity(employeeId, { pageNumber: page, pageSize: 15 })
  return (
    <Card>
      <CardBody>
        <ActivityFeed data={data} isLoading={isLoading} error={error} onRetry={() => void refetch()} onPageChange={setPage} />
      </CardBody>
    </Card>
  )
}

export const EmployeeAttendanceTab = ({ employeeId }: { employeeId: string }) => {
  const { t } = useTranslation('employees')
  const today = new Date()
  const [from, setFrom] = useState(toDateOnly(new Date(today.getFullYear(), today.getMonth(), 1)))
  const [to, setTo] = useState(todayDateOnly())
  const { data, isLoading, error, refetch } = useEmployeeAttendanceSummary(employeeId, { from, to })
  return (
    <div className="space-y-4">
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t('common:filters.from')}
            <Input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t('common:filters.to')}
            <Input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} />
          </label>
        </CardBody>
      </Card>
      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={t('attendance.present')} value={data ? `${formatNumber(data.daysPresent)} / ${formatNumber(data.expectedWorkingDays)}` : '—'} icon={<CalendarCheck className="size-5" />} tone="success" loading={isLoading} />
          <StatCard label={t('attendance.late')} value={formatNumber(data?.lateArrivals)} icon={<Clock className="size-5" />} tone="warning" loading={isLoading} />
          <StatCard label={t('attendance.early')} value={formatNumber(data?.earlyDepartures)} icon={<TimerReset className="size-5" />} tone="warning" loading={isLoading} />
          <StatCard label={t('attendance.hours')} value={formatHours(data?.totalHours)} hint={data ? t('attendance.average', { hours: formatHours(data.averageHoursPerDay) }) : undefined} icon={<Hourglass className="size-5" />} tone="info" loading={isLoading} />
          <StatCard label={t('attendance.leave')} value={formatNumber(data?.approvedLeaveDays)} icon={<Ban className="size-5" />} tone="neutral" loading={isLoading} />
          <StatCard label={t('attendance.open')} value={formatNumber(data?.openSessions)} icon={<Clock className="size-5" />} tone="neutral" loading={isLoading} />
        </div>
      )}
    </div>
  )
}

export const EmployeeTimeTab = ({ employeeId }: { employeeId: string }) => {
  const { t } = useTranslation('employees')
  const { t: te } = useTranslation('enums')
  const [period, setPeriod] = useState<TimesheetPeriod>('Weekly')
  const [date, setDate] = useState(todayDateOnly())
  const { data, isLoading, error, refetch } = useEmployeeTimeSummary(employeeId, period, date)
  return (
    <Card>
      <CardHeader
        title={t('time.title')}
        description={data ? t('time.range', { from: formatDate(data.from), to: formatDate(data.to), hours: formatHours(data.totalHours) }) : undefined}
        actions={
          <>
            <SegmentedControl size="sm" value={period} onChange={setPeriod} options={(['Daily', 'Weekly', 'Monthly'] as const).map((value) => ({ value, label: te(`TimesheetPeriod.${value}`) }))} />
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label={t('common:fields.date')} className="w-40" />
          </>
        }
      />
      <CardBody>
        {isLoading ? (
          <SkeletonLines lines={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.totalMinutes === 0 ? (
          <EmptyState compact icon={<Clock className="size-5" />} title={t('time.empty')} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <BarChartCard
              data={data.byDay.map((day) => ({ date: day.date, hours: Math.round((day.totalMinutes / 60) * 10) / 10 }))}
              xKey="date"
              xFormatter={formatChartDate}
              series={[{ key: 'hours', label: t('time.hours') }]}
              valueFormatter={(value) => formatHours(value)}
            />
            <div>
              <h4 className="mb-3 text-sm font-semibold">{t('time.byProject')}</h4>
              <ul className="space-y-2.5">
                {data.byProject.map((row) => (
                  <li key={row.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">{row.name}</span>
                    <span className="num font-semibold">{formatHours(row.totalHours)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
