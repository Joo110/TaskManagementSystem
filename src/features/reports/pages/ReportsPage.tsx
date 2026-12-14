import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { DataTable } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { EmptyState, ErrorState, ProgressBar } from '@/shared/components/Feedback'
import { Input } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { BarChartCard, LineChartCard, useChartPalette } from '@/shared/components/Charts'
import { DepartmentSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { DashboardFilters, toDashboardFilter, type FilterValues } from '@/features/dashboard/components/DashboardFilters'
import { useAssetReport, useAttendanceReport, useDepartmentWorkload, useEmployeePerformance, useProjectPerformance, useSupportReport, useTaskCompletion, useTimeTrackingReport } from '@/features/reports/hooks/useReports'
import { reportsService } from '@/features/reports/services/reportsService'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import type { ReportKind } from '@/shared/constants/enums'
import { saveBlob } from '@/shared/services/http'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { formatCurrency, formatDate, formatHours, formatNumber, formatChartDate } from '@/shared/utils/format'

const tabKinds: Record<string, ReportKind> = {
  employees: 'EmployeePerformance',
  tasks: 'TaskCompletion',
  projects: 'ProjectPerformance',
  attendance: 'Attendance',
  time: 'TimeTracking',
  workload: 'DepartmentWorkload',
  support: 'SupportTickets',
  assets: 'ItAssets',
}

const ReportsPage = () => {
  const { t } = useTranslation('reports')
  const { t: te } = useTranslation('enums')
  const palette = useChartPalette()
  const canExport = useCan(Permissions.Reports.Export)
  const list = useListState<FilterValues & { tab: string }>({})
  const values = list.state.filters
  const filter = useMemo(() => toDashboardFilter(values), [values])
  const now = new Date()
  const [period, setPeriod] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [attendanceDepartment, setAttendanceDepartment] = useState<string | null>(null)
  const [year, month] = period.split('-').map(Number)
  const [exporting, setExporting] = useState(false)
  const tabs = Object.keys(tabKinds).map((key) => ({ key, label: t(`tabs.${key}`) }))
  const [tab, setTab] = useTabParam(tabs, 'employees')
  const employees = useEmployeePerformance(filter, tab === 'employees')
  const completion = useTaskCompletion(filter, tab === 'tasks')
  const projects = useProjectPerformance(filter, tab === 'projects')
  const attendance = useAttendanceReport(year, month, attendanceDepartment ?? undefined, tab === 'attendance' && Boolean(year && month))
  const time = useTimeTrackingReport(filter, tab === 'time')
  const workload = useDepartmentWorkload(tab === 'workload')
  const support = useSupportReport(filter, tab === 'support')
  const assets = useAssetReport(tab === 'assets')
  const usesFilters = !['attendance', 'workload', 'assets'].includes(tab)

  const exportCsv = async () => {
    setExporting(true)
    try {
      const kind = tabKinds[tab]
      const params = kind === 'Attendance' ? { year, month, departmentId: attendanceDepartment ?? undefined } : filter
      const { blob, fileName } = await reportsService.exportCsv(kind, params)
      saveBlob(blob, fileName ?? `${kind}.csv`)
      toast.success(t('exported'))
    } catch (error) {
      const described = describeError(error)
      toast.error(described.title, described.description)
    } finally {
      setExporting(false)
    }
  }

  const active = { employees, tasks: completion, projects, attendance, time, workload, support, assets }[tab as keyof typeof tabKinds] ?? employees
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={canExport && <Button variant="outline" icon={<Download className="size-4" />} loading={exporting} onClick={() => void exportCsv()}>{t('export')}</Button>} />
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {usesFilters && (
        <DashboardFilters
          values={values}
          onChange={(changes) => list.setFilters(changes)}
          onReset={() => list.setFilters({ range: undefined, from: undefined, to: undefined, departmentId: undefined, teamId: undefined, projectId: undefined, employeeId: undefined })}
          activeCount={[values.departmentId, values.teamId, values.projectId, values.employeeId].filter(Boolean).length}
        />
      )}
      {tab === 'attendance' && (
        <Card className="mb-6">
          <CardBody className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              {t('month')}
              <Input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
            </label>
            <div className="w-60">
              <DepartmentSelect value={attendanceDepartment} onChange={setAttendanceDepartment} placeholder={t('dashboard:filters.anyDepartment')} />
            </div>
          </CardBody>
        </Card>
      )}
      {active.error && !active.data ? (
        <ErrorState error={active.error} onRetry={() => void active.refetch()} />
      ) : (
        <>
          {tab === 'employees' && (
            <Card>
              <DataTable
                rows={employees.data}
                rowKey={(row) => row.employeeId}
                loading={employees.isLoading}
                empty={<EmptyState compact title={t('empty')} />}
                columns={[
                  { key: 'name', header: t('cols.employee'), cell: (row) => <div><p className="font-medium">{row.employeeName}</p><p className="text-2xs text-muted">{row.departmentName ?? '—'}</p></div> },
                  { key: 'assigned', header: t('cols.assigned'), cell: (row) => <span className="num">{formatNumber(row.assignedTasks)}</span> },
                  { key: 'completed', header: t('cols.completed'), cell: (row) => <span className="num">{formatNumber(row.completedTasks)}</span> },
                  { key: 'onTime', header: t('cols.onTime'), cell: (row) => <ProgressBar value={row.onTimeRate} showLabel className="w-28" tone={row.onTimeRate >= 80 ? 'success' : row.onTimeRate >= 50 ? 'warning' : 'danger'} /> },
                  { key: 'overdue', header: t('cols.overdue'), cell: (row) => <span className={`num ${row.overdueOpenTasks > 0 ? 'font-semibold text-danger' : ''}`}>{formatNumber(row.overdueOpenTasks)}</span> },
                  { key: 'rejections', header: t('cols.rejections'), cell: (row) => <span className="num">{formatNumber(row.reviewRejections)} / {formatNumber(row.testingRejections)}</span>, hideBelow: 'lg' },
                  { key: 'hours', header: t('cols.logged'), cell: (row) => <span className="num">{formatHours(row.loggedHours)}</span>, hideBelow: 'md' },
                  { key: 'accuracy', header: t('cols.estimateAccuracy'), cell: (row) => <span className="num">{formatHours(row.estimatedHoursOfCompleted)} / {formatHours(row.actualHoursOfCompleted)}</span>, hideBelow: 'xl' },
                ]}
              />
            </Card>
          )}
          {tab === 'tasks' && (
            <div className="space-y-6">
              <Card>
                <CardHeader title={t('tasks.trend')} />
                <CardBody>
                  {completion.data && completion.data.length > 0 ? (
                    <LineChartCard data={completion.data} xKey="date" xFormatter={formatChartDate} series={[{ key: 'created', label: t('tasks.created'), color: palette.series[2] }, { key: 'completed', label: t('tasks.completed'), color: palette.series[4] }]} height={320} />
                  ) : (
                    <EmptyState compact title={completion.isLoading ? t('common:states.loading') : t('empty')} />
                  )}
                </CardBody>
              </Card>
              <Card>
                <DataTable rows={completion.data ? [...completion.data].reverse() : undefined} rowKey={(row) => row.date} loading={completion.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                  { key: 'date', header: t('cols.date'), cell: (row) => formatDate(row.date) },
                  { key: 'created', header: t('tasks.created'), cell: (row) => <span className="num">{formatNumber(row.created)}</span> },
                  { key: 'completed', header: t('tasks.completed'), cell: (row) => <span className="num">{formatNumber(row.completed)}</span> },
                ]} />
              </Card>
            </div>
          )}
          {tab === 'projects' && (
            <Card>
              <DataTable
                rows={projects.data}
                rowKey={(row) => row.projectId}
                loading={projects.isLoading}
                empty={<EmptyState compact title={t('empty')} />}
                columns={[
                  { key: 'name', header: t('cols.project'), cell: (row) => <div><p className="font-medium">{row.name}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.code}</p></div> },
                  { key: 'status', header: t('cols.status'), cell: (row) => <div className="flex flex-wrap gap-1"><StatusBadge type="ProjectStatus" value={row.status} />{row.isBehindSchedule && <Badge tone="warning">{t('behind')}</Badge>}</div> },
                  { key: 'progress', header: t('cols.progress'), cell: (row) => <ProgressBar value={row.progressPercentage} showLabel className="w-28" tone={row.isBehindSchedule ? 'warning' : 'primary'} /> },
                  { key: 'tasks', header: t('cols.tasks'), cell: (row) => <span className="num">{formatNumber(row.completedTasks)} / {formatNumber(row.totalTasks)}{row.overdueTasks > 0 && <span className="ms-1 text-danger">({formatNumber(row.overdueTasks)})</span>}</span> },
                  { key: 'hours', header: t('cols.hours'), cell: (row) => <span className="num">{formatHours(row.loggedHours)} / {formatHours(row.estimatedHours)}</span>, hideBelow: 'lg' },
                  { key: 'budget', header: t('cols.budget'), cell: (row) => <span className="num">{formatCurrency(row.actualCost)} / {formatCurrency(row.budget)}</span>, hideBelow: 'xl' },
                  { key: 'due', header: t('cols.due'), cell: (row) => formatDate(row.expectedEndDate), hideBelow: 'md' },
                ]}
              />
            </Card>
          )}
          {tab === 'attendance' && (
            <Card>
              {attendance.data && <CardHeader title={t('attendance.title', { month: period })} description={t('attendance.workingDays', { count: attendance.data.workingDays })} />}
              <DataTable rows={attendance.data?.rows} rowKey={(row) => row.employeeId} loading={attendance.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                { key: 'name', header: t('cols.employee'), cell: (row) => <div><p className="font-medium">{row.employeeName}</p><p className="text-2xs text-muted">{row.departmentName ?? '—'}</p></div> },
                { key: 'present', header: t('attendance.present'), cell: (row) => <span className="num">{formatNumber(row.daysPresent)}</span> },
                { key: 'late', header: t('attendance.late'), cell: (row) => <span className="num">{formatNumber(row.lateArrivals)}</span> },
                { key: 'early', header: t('attendance.early'), cell: (row) => <span className="num">{formatNumber(row.earlyDepartures)}</span>, hideBelow: 'md' },
                { key: 'hours', header: t('cols.hours'), cell: (row) => <span className="num">{formatHours(row.totalHours)}</span> },
                { key: 'leave', header: t('attendance.leave'), cell: (row) => <span className="num">{formatNumber(row.approvedLeaveDays)}</span>, hideBelow: 'lg' },
              ]} />
            </Card>
          )}
          {tab === 'time' && (
            <div className="space-y-6">
              {time.data && time.data.length > 0 && (
                <Card>
                  <CardHeader title={t('time.chart')} />
                  <CardBody>
                    <BarChartCard data={[...time.data].sort((a, b) => b.totalHours - a.totalHours).slice(0, 15).map((row) => ({ name: row.employeeName, timer: row.timerHours, manual: row.manualHours }))} xKey="name" valueFormatter={formatHours} series={[{ key: 'timer', label: te('TimeEntrySource.Timer'), stackId: 'h', color: palette.series[1] }, { key: 'manual', label: te('TimeEntrySource.Manual'), stackId: 'h', color: palette.series[3] }]} />
                  </CardBody>
                </Card>
              )}
              <Card>
                <DataTable rows={time.data} rowKey={(row) => row.employeeId} loading={time.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                  { key: 'name', header: t('cols.employee'), cell: (row) => <div><p className="font-medium">{row.employeeName}</p><p className="text-2xs text-muted">{row.departmentName ?? '—'}</p></div> },
                  { key: 'total', header: t('cols.hours'), cell: (row) => <span className="num font-semibold">{formatHours(row.totalHours)}</span> },
                  { key: 'timer', header: te('TimeEntrySource.Timer'), cell: (row) => <span className="num">{formatHours(row.timerHours)}</span>, hideBelow: 'md' },
                  { key: 'manual', header: te('TimeEntrySource.Manual'), cell: (row) => <span className="num">{formatHours(row.manualHours)}</span>, hideBelow: 'md' },
                  { key: 'entries', header: t('time.entries'), cell: (row) => <span className="num">{formatNumber(row.entries)}</span>, hideBelow: 'lg' },
                  { key: 'tasks', header: t('time.tasks'), cell: (row) => <span className="num">{formatNumber(row.distinctTasks)}</span>, hideBelow: 'lg' },
                ]} />
              </Card>
            </div>
          )}
          {tab === 'workload' && (
            <Card>
              <DataTable rows={workload.data} rowKey={(row) => row.departmentId} loading={workload.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                { key: 'name', header: t('cols.department'), cell: (row) => <span className="font-medium">{row.name}</span> },
                { key: 'employees', header: t('workload.employees'), cell: (row) => <span className="num">{formatNumber(row.activeEmployees)}</span> },
                { key: 'open', header: t('workload.open'), cell: (row) => <span className="num">{formatNumber(row.openTasks)}</span> },
                { key: 'avg', header: t('workload.average'), cell: (row) => <span className="num">{formatNumber(row.averageOpenTasksPerEmployee, 1)}</span> },
                { key: 'hours', header: t('workload.hours'), cell: (row) => <span className="num">{formatHours(row.estimatedOpenHours)}</span>, hideBelow: 'md' },
                { key: 'overdue', header: t('cols.overdue'), cell: (row) => <span className={`num ${row.overdueTasks > 0 ? 'font-semibold text-danger' : ''}`}>{formatNumber(row.overdueTasks)}</span> },
              ]} />
            </Card>
          )}
          {tab === 'support' && (
            <Card>
              <DataTable rows={support.data} rowKey={(row) => `${row.category}-${row.priority}`} loading={support.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                { key: 'category', header: t('support.category'), cell: (row) => te(`TicketCategory.${row.category}`) },
                { key: 'priority', header: t('support.priority'), cell: (row) => <StatusBadge type="Priority" value={row.priority} dot={false} /> },
                { key: 'created', header: t('support.created'), cell: (row) => <span className="num">{formatNumber(row.created)}</span> },
                { key: 'resolved', header: t('support.resolved'), cell: (row) => <span className="num">{formatNumber(row.resolved)}</span> },
                { key: 'open', header: t('support.open'), cell: (row) => <span className="num">{formatNumber(row.open)}</span>, hideBelow: 'md' },
                { key: 'breached', header: t('support.breached'), cell: (row) => <span className={`num ${row.slaBreached > 0 ? 'font-semibold text-danger' : ''}`}>{formatNumber(row.slaBreached)}</span> },
                { key: 'avg', header: t('support.average'), cell: (row) => <span className="num">{formatHours(row.averageResolutionHours)}</span>, hideBelow: 'lg' },
              ]} />
            </Card>
          )}
          {tab === 'assets' && (
            <Card>
              <DataTable rows={assets.data} rowKey={(row) => `${row.type}-${row.status}`} loading={assets.isLoading} empty={<EmptyState compact title={t('empty')} />} columns={[
                { key: 'type', header: t('assets.type'), cell: (row) => te(`AssetType.${row.type}`) },
                { key: 'status', header: t('cols.status'), cell: (row) => <StatusBadge type="AssetStatus" value={row.status} /> },
                { key: 'count', header: t('assets.count'), cell: (row) => <span className="num">{formatNumber(row.count)}</span> },
                { key: 'warranty', header: t('assets.warranty'), cell: (row) => <span className={`num ${row.warrantyExpiringIn90Days > 0 ? 'font-semibold text-warning' : ''}`}>{formatNumber(row.warrantyExpiringIn90Days)}</span> },
                { key: 'cost', header: t('assets.cost'), cell: (row) => <span className="num">{formatCurrency(row.totalPurchaseCost)}</span> },
              ]} />
            </Card>
          )}
        </>
      )}
      <p className="mt-4 text-2xs text-subtle">{t('note')}</p>
    </div>
  )
}

export default ReportsPage
