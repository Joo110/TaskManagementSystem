import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Activity, CheckCircle2, Clock, FolderKanban, ListTodo, Pencil, Power, PowerOff, Timer, Users, UsersRound } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { StatCard } from '@/shared/components/StatCard'
import { CardSkeleton, EmptyState, ErrorState, ProgressBar } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { Input } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { DepartmentFormDialog } from '@/features/departments/components/DepartmentFormDialog'
import { useDepartment, useDepartmentEmployees, useDepartmentPerformance, useDepartmentProjects, useDepartmentStatus, useDepartmentTeams } from '@/features/departments/hooks/useDepartments'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatDate, formatHours, formatNumber, formatPercent, todayDateOnly, toDateOnly, addDays } from '@/shared/utils/format'

const PerformanceTab = ({ id }: { id: string }) => {
  const { t } = useTranslation('departments')
  const [from, setFrom] = useState(toDateOnly(addDays(new Date(), -30)))
  const [to, setTo] = useState(todayDateOnly())
  const { data, isLoading, error, refetch } = useDepartmentPerformance(id, { from, to })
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
          <StatCard label={t('performance.completed')} value={formatNumber(data?.completedTasksInPeriod)} icon={<CheckCircle2 className="size-5" />} tone="success" loading={isLoading} />
          <StatCard label={t('performance.onTime')} value={formatPercent(data?.onTimeCompletionRate)} icon={<Timer className="size-5" />} tone="primary" loading={isLoading} />
          <StatCard label={t('performance.open')} value={formatNumber(data?.openTasks)} icon={<ListTodo className="size-5" />} tone="info" loading={isLoading} />
          <StatCard label={t('performance.overdue')} value={formatNumber(data?.overdueTasks)} icon={<Clock className="size-5" />} tone={data && data.overdueTasks > 0 ? 'danger' : 'neutral'} loading={isLoading} />
          <StatCard label={t('performance.hours')} value={formatHours(data?.loggedHoursInPeriod)} icon={<Activity className="size-5" />} tone="accent" loading={isLoading} />
          <StatCard label={t('performance.activeEmployees')} value={formatNumber(data?.activeEmployees)} icon={<Users className="size-5" />} tone="neutral" loading={isLoading} />
          <StatCard label={t('performance.activeProjects')} value={formatNumber(data?.activeProjects)} icon={<FolderKanban className="size-5" />} tone="neutral" loading={isLoading} />
          <StatCard label={t('performance.completedProjects')} value={formatNumber(data?.completedProjects)} icon={<CheckCircle2 className="size-5" />} tone="neutral" loading={isLoading} />
        </div>
      )}
    </div>
  )
}

const DepartmentDetailsPage = () => {
  const { t } = useTranslation('departments')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { can } = usePermissions()
  const canManage = can(Permissions.Departments.Manage)
  const { data: department, isLoading, error, refetch } = useDepartment(id)
  const status = useDepartmentStatus(id)
  const [editing, setEditing] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [employeePage, setEmployeePage] = useState(1)
  const tabs = [
    { key: 'employees', label: t('tabs.employees'), count: department?.employeeCount, hidden: !can(Permissions.Employees.View) },
    { key: 'teams', label: t('tabs.teams'), count: department?.teamCount, hidden: !can(Permissions.Teams.View) },
    { key: 'projects', label: t('tabs.projects'), hidden: !can(Permissions.Projects.View) },
    { key: 'performance', label: t('tabs.performance'), hidden: !can(Permissions.Reports.View) },
  ]
  const [tab, setTab] = useTabParam(tabs, 'employees')
  const employees = useDepartmentEmployees(id, { pageNumber: employeePage, pageSize: 15 }, tab === 'employees')
  const teams = useDepartmentTeams(id, tab === 'teams')
  const projects = useDepartmentProjects(id, tab === 'projects')

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !department) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div>
      <PageHeader
        title={department.name}
        description={department.description ?? undefined}
        breadcrumbs={[{ label: t('title'), to: '/departments' }, { label: department.name }]}
        meta={
          <>
            {department.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>}
            <span className="text-2xs text-subtle">{t('createdOn', { date: formatDate(department.createdAt) })}</span>
          </>
        }
        actions={
          canManage && (
            <>
              {department.isActive ? (
                <Button variant="outline" icon={<PowerOff className="size-4" />} onClick={() => setConfirm(true)}>
                  {t('common:actions.deactivate')}
                </Button>
              ) : (
                <Button variant="outline" icon={<Power className="size-4" />} onClick={() => status.mutate(true)} loading={status.isPending}>
                  {t('common:actions.activate')}
                </Button>
              )}
              <Button icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
                {t('common:actions.edit')}
              </Button>
            </>
          )
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardBody>
            <p className="mb-2 text-sm font-medium text-muted">{t('fields.manager')}</p>
            {department.managerId ? (
              <Link to={`/employees/${department.managerId}`}>
                <AvatarWithName name={department.managerName} size="md" />
              </Link>
            ) : (
              <p className="text-sm text-subtle">{t('noManager')}</p>
            )}
          </CardBody>
        </Card>
        <StatCard label={t('stats.employees')} value={formatNumber(department.employeeCount)} icon={<Users className="size-5" />} />
        <StatCard label={t('stats.teams')} value={formatNumber(department.teamCount)} icon={<UsersRound className="size-5" />} tone="accent" />
        <StatCard label={t('stats.projects')} value={formatNumber(department.activeProjectCount)} icon={<FolderKanban className="size-5" />} tone="info" />
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'employees' && (
        <Card>
          <DataTable
            rows={employees.data?.items}
            rowKey={(row) => row.id}
            loading={employees.isLoading || employees.isFetching}
            error={employees.error}
            onRetry={() => void employees.refetch()}
            page={employees.data}
            onPageChange={setEmployeePage}
            onRowClick={(row) => navigate(`/employees/${row.id}`)}
            empty={<EmptyState compact icon={<Users className="size-5" />} title={t('noEmployees')} />}
            columns={[
              { key: 'name', header: t('employees:fields.fullName'), cell: (row) => <AvatarWithName name={row.fullName} subtitle={row.jobTitle} fileId={row.profileImageFileId} /> },
              { key: 'team', header: t('employees:fields.team'), cell: (row) => row.teamName ?? '—', hideBelow: 'md' },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="EmploymentStatus" value={row.employmentStatus} /> },
            ]}
          />
        </Card>
      )}
      {tab === 'teams' && (
        <Card>
          <DataTable
            rows={teams.data}
            rowKey={(row) => row.id}
            loading={teams.isLoading}
            error={teams.error}
            onRetry={() => void teams.refetch()}
            onRowClick={(row) => navigate(`/teams/${row.id}`)}
            empty={<EmptyState compact icon={<UsersRound className="size-5" />} title={t('noTeams')} />}
            columns={[
              { key: 'name', header: t('teams:fields.name'), cell: (row) => <span className="font-medium">{row.name}</span> },
              { key: 'leader', header: t('teams:fields.leader'), cell: (row) => (row.leaderName ? <AvatarWithName name={row.leaderName} size="xs" /> : '—') },
              { key: 'members', header: t('teams:fields.members'), cell: (row) => <span className="num">{formatNumber(row.memberCount)}</span> },
              { key: 'status', header: t('common:fields.status'), cell: (row) => (row.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>) },
            ]}
          />
        </Card>
      )}
      {tab === 'projects' && (
        <Card>
          <CardHeader title={t('tabs.projects')} description={t('projectsHint')} />
          <DataTable
            rows={projects.data}
            rowKey={(row) => row.id}
            loading={projects.isLoading}
            error={projects.error}
            onRetry={() => void projects.refetch()}
            onRowClick={(row) => navigate(`/projects/${row.id}`)}
            empty={<EmptyState compact icon={<FolderKanban className="size-5" />} title={t('noProjects')} />}
            columns={[
              { key: 'name', header: t('projects:fields.name'), cell: (row) => <div><p className="font-medium">{row.name}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.code}</p></div> },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="ProjectStatus" value={row.status} /> },
              { key: 'priority', header: t('common:fields.priority'), cell: (row) => <StatusBadge type="Priority" value={row.priority} dot={false} />, hideBelow: 'md' },
              { key: 'progress', header: t('projects:fields.progress'), cell: (row) => <ProgressBar value={row.progressPercentage} showLabel className="w-32" /> },
              { key: 'due', header: t('projects:fields.expectedEndDate'), cell: (row) => formatDate(row.expectedEndDate), hideBelow: 'lg' },
            ]}
          />
        </Card>
      )}
      {tab === 'performance' && <PerformanceTab id={id} />}
      <DepartmentFormDialog open={editing} onClose={() => setEditing(false)} department={department} />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => status.mutate(false, { onSuccess: () => setConfirm(false) })}
        loading={status.isPending}
        title={t('deactivateTitle')}
        description={t('deactivateConfirm', { name: department.name })}
        confirmLabel={t('common:actions.deactivate')}
      />
    </div>
  )
}

export default DepartmentDetailsPage
