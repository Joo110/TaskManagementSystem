import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarCheck, CalendarX2, Clock, Pencil, Plane, TimerReset, Users } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { StatCard } from '@/shared/components/StatCard'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { Input, Select } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { DepartmentSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { TodayCard } from '@/features/attendance/components/TodayCard'
import { CorrectionDialog } from '@/features/attendance/components/CorrectionDialog'
import { useAttendanceList, useDailyAttendance, useMonthlyAttendance } from '@/features/attendance/hooks/useAttendance'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { attendanceStatuses, type AttendanceStatus } from '@/shared/constants/enums'
import type { AttendanceRecord } from '@/features/attendance/types'
import { formatDate, formatHours, formatMinutes, formatNumber, formatTime, todayDateOnly } from '@/shared/utils/format'

const HistoryTab = ({ canFilterEmployees, canCorrect }: { canFilterEmployees: boolean; canCorrect: boolean }) => {
  const { t } = useTranslation('attendance')
  const { t: te } = useTranslation('enums')
  const user = useCurrentUser()
  const list = useListState<{ employeeId: string; departmentId: string; status: string; from: string; to: string }>({ sortBy: 'workDate', sortDirection: 'Desc' })
  const { filters } = list.state
  const [correcting, setCorrecting] = useState<AttendanceRecord | null>(null)
  const { data, isLoading, isFetching, error, refetch } = useAttendanceList({
    ...list.query,
    employeeId: filters.employeeId || undefined,
    departmentId: filters.departmentId || undefined,
    status: (filters.status || undefined) as AttendanceStatus | undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  })
  const columns: Column<AttendanceRecord>[] = [
    { key: 'date', header: t('fields.date'), sortKey: 'workDate', cell: (row) => <span className="font-medium">{formatDate(row.workDate)}</span> },
    ...(canFilterEmployees ? [{ key: 'employee', header: t('fields.employee'), sortKey: 'employee', cell: (row: AttendanceRecord) => <AvatarWithName name={row.employeeName} subtitle={row.departmentName} size="xs" /> }] : []),
    { key: 'in', header: t('fields.checkIn'), sortKey: 'checkInAt', cell: (row) => <span className="num">{formatTime(row.checkInAt)}</span> },
    { key: 'out', header: t('fields.checkOut'), cell: (row) => <span className="num">{row.checkOutAt ? formatTime(row.checkOutAt) : <span className="text-info">{t('openSession')}</span>}</span> },
    { key: 'worked', header: t('fields.worked'), sortKey: 'workedMinutes', cell: (row) => <span className="num">{formatMinutes(row.workedMinutes)}</span> },
    { key: 'late', header: t('fields.late'), cell: (row) => (row.lateMinutes > 0 ? <span className="num text-warning">{formatMinutes(row.lateMinutes)}</span> : '—'), hideBelow: 'lg' },
    { key: 'early', header: t('fields.early'), cell: (row) => (row.earlyDepartureMinutes > 0 ? <span className="num text-warning">{formatMinutes(row.earlyDepartureMinutes)}</span> : '—'), hideBelow: 'xl' },
    { key: 'status', header: t('fields.status'), cell: (row) => <StatusBadge type="AttendanceStatus" value={row.status} /> },
    ...(canCorrect
      ? [{ key: 'actions', header: '', align: 'end' as const, cell: (row: AttendanceRecord) => (row.employeeId !== user?.employeeId ? <Button variant="ghost" size="icon-sm" onClick={() => setCorrecting(row)} aria-label={t('correction.title')} title={t('correction.title')}><Pencil className="size-4" /></Button> : null) }]
      : []),
  ]
  return (
    <Card>
      <FilterBar
        activeCount={list.activeFilterCount}
        onReset={list.reset}
        filters={
          <>
            {canFilterEmployees && <EmployeeSelect value={filters.employeeId || null} onChange={(value) => list.setFilter('employeeId', value ?? undefined)} placeholder={t('filters.anyEmployee')} />}
            {canFilterEmployees && <DepartmentSelect value={filters.departmentId || null} onChange={(value) => list.setFilter('departmentId', value ?? undefined)} placeholder={t('filters.anyDepartment')} />}
            <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={attendanceStatuses.map((value) => ({ value, label: te(`AttendanceStatus.${value}`) }))} />
            <Input type="date" value={filters.from ?? ''} onChange={(event) => list.setFilter('from', event.target.value)} aria-label={t('common:filters.from')} />
            <Input type="date" value={filters.to ?? ''} onChange={(event) => list.setFilter('to', event.target.value)} aria-label={t('common:filters.to')} />
          </>
        }
      />
      <DataTable
        columns={columns}
        rows={data?.items}
        rowKey={(row) => row.id}
        loading={isLoading || isFetching}
        error={error}
        onRetry={() => void refetch()}
        sortBy={list.state.sortBy}
        sortDirection={list.state.sortDirection}
        onSort={list.setSort}
        page={data}
        onPageChange={list.setPage}
        onPageSizeChange={list.setPageSize}
        empty={<EmptyState compact icon={<CalendarCheck className="size-5" />} title={t('empty')} />}
        mobileCard={(row) => (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">{formatDate(row.workDate)}</p>
              <p className="num text-2xs text-muted">{formatTime(row.checkInAt)} – {row.checkOutAt ? formatTime(row.checkOutAt) : t('openSession')} · {formatMinutes(row.workedMinutes)}</p>
              {canFilterEmployees && <p className="text-2xs text-muted">{row.employeeName}</p>}
            </div>
            <StatusBadge type="AttendanceStatus" value={row.status} />
          </div>
        )}
      />
      <CorrectionDialog record={correcting} onClose={() => setCorrecting(null)} />
    </Card>
  )
}

const DailyTab = () => {
  const { t } = useTranslation('attendance')
  const [date, setDate] = useState(todayDateOnly())
  const [departmentId, setDepartmentId] = useState<string | null>(null)
  const { data, isLoading, error, refetch } = useDailyAttendance(date, departmentId ?? undefined)
  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t('fields.date')}
            <Input type="date" value={date} max={todayDateOnly()} onChange={(event) => setDate(event.target.value)} />
          </label>
          <div className="w-60">
            <DepartmentSelect value={departmentId} onChange={setDepartmentId} placeholder={t('filters.anyDepartment')} />
          </div>
        </CardBody>
      </Card>
      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label={t('daily.active')} value={formatNumber(data?.activeEmployees)} icon={<Users className="size-5" />} tone="neutral" loading={isLoading} />
            <StatCard label={t('daily.present')} value={formatNumber(data?.present)} icon={<CalendarCheck className="size-5" />} tone="success" loading={isLoading} />
            <StatCard label={t('daily.late')} value={formatNumber(data?.late)} icon={<Clock className="size-5" />} tone="warning" loading={isLoading} />
            <StatCard label={t('daily.notCheckedIn')} value={formatNumber(data?.notCheckedIn)} icon={<CalendarX2 className="size-5" />} tone="danger" loading={isLoading} />
            <StatCard label={t('daily.onLeave')} value={formatNumber(data?.onLeave)} icon={<Plane className="size-5" />} tone="info" loading={isLoading} />
          </div>
          <Card>
            <CardHeader title={t('daily.records')} />
            <DataTable
              rows={data?.records}
              rowKey={(row) => row.id}
              loading={isLoading}
              empty={<EmptyState compact title={t('empty')} />}
              columns={[
                { key: 'employee', header: t('fields.employee'), cell: (row) => <AvatarWithName name={row.employeeName} subtitle={row.departmentName} size="xs" /> },
                { key: 'in', header: t('fields.checkIn'), cell: (row) => <span className="num">{formatTime(row.checkInAt)}</span> },
                { key: 'out', header: t('fields.checkOut'), cell: (row) => <span className="num">{row.checkOutAt ? formatTime(row.checkOutAt) : t('openSession')}</span> },
                { key: 'worked', header: t('fields.worked'), cell: (row) => <span className="num">{formatMinutes(row.workedMinutes)}</span>, hideBelow: 'md' },
                { key: 'status', header: t('fields.status'), cell: (row) => <StatusBadge type="AttendanceStatus" value={row.status} /> },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  )
}

const MonthlyTab = () => {
  const { t } = useTranslation('attendance')
  const now = new Date()
  const [period, setPeriod] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [departmentId, setDepartmentId] = useState<string | null>(null)
  const [year, month] = period.split('-').map(Number)
  const { data, isLoading, error, refetch } = useMonthlyAttendance(year, month, departmentId ?? undefined, Boolean(year && month))
  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t('monthly.month')}
            <Input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
          </label>
          <div className="w-60">
            <DepartmentSelect value={departmentId} onChange={setDepartmentId} placeholder={t('filters.anyDepartment')} />
          </div>
          {data && <p className="text-sm text-muted">{t('monthly.workingDays', { count: data.workingDays })}</p>}
        </CardBody>
      </Card>
      <Card>
        {isLoading ? (
          <CardBody>
            <SkeletonLines lines={8} />
          </CardBody>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <DataTable
            rows={data?.rows}
            rowKey={(row) => row.employeeId}
            empty={<EmptyState compact title={t('empty')} />}
            columns={[
              { key: 'employee', header: t('fields.employee'), cell: (row) => <AvatarWithName name={row.employeeName} subtitle={row.departmentName} size="xs" /> },
              { key: 'present', header: t('monthly.present'), cell: (row) => <span className="num">{formatNumber(row.daysPresent)} / {formatNumber(data?.workingDays)}</span> },
              { key: 'late', header: t('monthly.late'), cell: (row) => <span className={`num ${row.lateArrivals > 0 ? 'text-warning' : ''}`}>{formatNumber(row.lateArrivals)}</span> },
              { key: 'early', header: t('monthly.early'), cell: (row) => <span className="num">{formatNumber(row.earlyDepartures)}</span>, hideBelow: 'md' },
              { key: 'hours', header: t('monthly.hours'), cell: (row) => <span className="num">{formatHours(row.totalHours)}</span> },
              { key: 'leave', header: t('monthly.leave'), cell: (row) => <span className="num">{formatNumber(row.approvedLeaveDays)}</span>, hideBelow: 'lg' },
            ]}
          />
        )}
      </Card>
    </div>
  )
}

const AttendancePage = () => {
  const { t } = useTranslation('attendance')
  const { can } = usePermissions()
  const user = useCurrentUser()
  const canReports = can(Permissions.Attendance.View)
  const tabs = [
    { key: 'history', label: canReports ? t('tabs.records') : t('tabs.myHistory'), icon: <TimerReset className="size-4" /> },
    { key: 'daily', label: t('tabs.daily'), hidden: !canReports },
    { key: 'monthly', label: t('tabs.monthly'), hidden: !canReports },
  ]
  const [tab, setTab] = useTabParam(tabs, 'history')
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} />
      <div className="space-y-6">
        {user?.employeeId ? <TodayCard /> : <Card><EmptyState compact title={t('noEmployeeProfile')} /></Card>}
        <Tabs items={tabs} value={tab} onChange={setTab} />
        {tab === 'history' && <HistoryTab canFilterEmployees={canReports || can(Permissions.Attendance.Manage)} canCorrect={can(Permissions.Attendance.Manage)} />}
        {tab === 'daily' && <DailyTab />}
        {tab === 'monthly' && <MonthlyTab />}
      </div>
    </div>
  )
}

export default AttendancePage
