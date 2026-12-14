import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Pencil, Plus, Send, Trash2, XCircle } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { AvatarWithName } from '@/shared/components/Avatar'
import { BarChartCard } from '@/shared/components/Charts'
import { EmployeeSelect, ProjectSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { ActiveTimerCard } from '@/features/time-tracking/components/ActiveTimerCard'
import { TimeEntryDialog } from '@/features/time-tracking/components/TimeEntryDialog'
import { useTimeEntries, useTimeEntryActions, useTimesheetActions, useTimesheets, useWeeklyTimesheet } from '@/features/time-tracking/hooks/useTimeTracking'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { timeEntrySources, timesheetStatuses, type TimeEntrySource, type TimesheetStatus } from '@/shared/constants/enums'
import type { TimeEntry, Timesheet } from '@/features/time-tracking/types'
import { addDays, formatDate, formatDateTime, formatHours, formatMinutes, formatTime, formatWeekday, parseDateOnly, startOfWeek, toDateOnly } from '@/shared/utils/format'

const EntriesTab = ({ canSeeOthers }: { canSeeOthers: boolean }) => {
  const { t } = useTranslation('time')
  const { t: te } = useTranslation('enums')
  const user = useCurrentUser()
  const list = useListState<{ employeeId: string; projectId: string; source: string; from: string; to: string }>({ sortBy: 'startedAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const [editing, setEditing] = useState<{ open: boolean; entry?: TimeEntry }>({ open: false })
  const [deleting, setDeleting] = useState<TimeEntry | null>(null)
  const { remove } = useTimeEntryActions()
  const { data, isLoading, isFetching, error, refetch } = useTimeEntries({
    ...list.query,
    employeeId: filters.employeeId || undefined,
    projectId: filters.projectId || undefined,
    source: (filters.source || undefined) as TimeEntrySource | undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  })
  const editable = (entry: TimeEntry) => entry.employeeId === user?.employeeId && !entry.isRunning && !entry.timesheetId
  const columns: Column<TimeEntry>[] = [
    { key: 'date', header: t('fields.date'), sortKey: 'startedAt', cell: (row) => <div><p className="font-medium">{formatDate(row.startedAt)}</p><p className="num text-2xs text-muted">{formatTime(row.startedAt)} – {row.endedAt ? formatTime(row.endedAt) : t('running')}</p></div> },
    ...(canSeeOthers ? [{ key: 'employee', header: t('fields.employee'), sortKey: 'employee', cell: (row: TimeEntry) => <AvatarWithName name={row.employeeName} size="xs" /> }] : []),
    { key: 'task', header: t('fields.task'), cell: (row) => <Link to={`/tasks/${row.taskId}`} className="block max-w-xs hover:text-primary"><span className="font-mono text-2xs font-semibold text-primary" dir="ltr">{row.taskKey}</span><span className="block truncate">{row.taskTitle}</span></Link> },
    { key: 'project', header: t('fields.project'), cell: (row) => row.projectName, hideBelow: 'xl' },
    { key: 'duration', header: t('fields.duration'), sortKey: 'durationMinutes', cell: (row) => <span className="num font-semibold">{formatMinutes(row.durationMinutes)}</span> },
    { key: 'source', header: t('fields.source'), cell: (row) => <Badge tone={row.source === 'Timer' ? 'info' : 'neutral'}>{te(`TimeEntrySource.${row.source}`)}</Badge>, hideBelow: 'md' },
    { key: 'locked', header: '', cell: (row) => (row.timesheetId ? <Badge>{t('locked')}</Badge> : null), hideBelow: 'lg' },
    {
      key: 'actions',
      header: '',
      align: 'end',
      cell: (row) =>
        editable(row) ? (
          <span className="inline-flex gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => setEditing({ open: true, entry: row })} aria-label={t('common:actions.edit')}>
              <Pencil className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(row)} aria-label={t('common:actions.delete')} className="hover:text-danger">
              <Trash2 className="size-4" />
            </Button>
          </span>
        ) : null,
    },
  ]
  return (
    <Card>
      <FilterBar
        activeCount={list.activeFilterCount}
        onReset={list.reset}
        filters={
          <>
            {canSeeOthers && <EmployeeSelect value={filters.employeeId || null} onChange={(value) => list.setFilter('employeeId', value ?? undefined)} placeholder={t('filters.anyEmployee')} />}
            <ProjectSelect value={filters.projectId || null} onChange={(value) => list.setFilter('projectId', value ?? undefined)} placeholder={t('filters.anyProject')} />
            <Select aria-label={t('fields.source')} value={filters.source ?? ''} onChange={(event) => list.setFilter('source', event.target.value)} placeholder={t('common:states.all')} options={timeEntrySources.map((value) => ({ value, label: te(`TimeEntrySource.${value}`) }))} />
            <Input type="date" value={filters.from ?? ''} onChange={(event) => list.setFilter('from', event.target.value)} aria-label={t('common:filters.from')} />
            <Input type="date" value={filters.to ?? ''} onChange={(event) => list.setFilter('to', event.target.value)} aria-label={t('common:filters.to')} />
          </>
        }
        actions={user?.employeeId && <Button icon={<Plus className="size-4" />} onClick={() => setEditing({ open: true })}>{t('entries.add')}</Button>}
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
        empty={<EmptyState compact icon={<Clock className="size-5" />} title={t('entries.empty')} />}
        mobileCard={(row) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{row.taskKey} · {row.taskTitle}</p>
              <p className="text-2xs text-muted">{formatDateTime(row.startedAt)}</p>
            </div>
            <span className="num font-semibold">{formatMinutes(row.durationMinutes)}</span>
          </div>
        )}
      />
      <TimeEntryDialog open={editing.open} entry={editing.entry} onClose={() => setEditing({ open: false })} />
      <ConfirmDialog open={deleting !== null} onClose={() => setDeleting(null)} onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })} loading={remove.isPending} title={t('entries.deleteTitle')} description={t('entries.deleteConfirm')} confirmLabel={t('common:actions.delete')} />
    </Card>
  )
}

const WeeklyTab = () => {
  const { t, i18n } = useTranslation('time')
  const user = useCurrentUser()
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), 1))
  const weekStartValue = toDateOnly(weekStart)
  const { data, isLoading, error, refetch } = useWeeklyTimesheet(user?.employeeId, weekStartValue)
  const { submit } = useTimesheetActions()
  const rtl = i18n.dir() === 'rtl'
  const Prev = rtl ? ChevronRight : ChevronLeft
  const Next = rtl ? ChevronLeft : ChevronRight
  const canSubmit = data && (data.status === 'Draft' || data.status === 'Rejected') && data.totalMinutes > 0
  if (!user?.employeeId) return <Card><EmptyState compact title={t('noEmployeeProfile')} /></Card>
  return (
    <Card>
      <CardHeader
        title={t('weekly.title')}
        description={t('weekly.range', { from: formatDate(weekStart), to: formatDate(addDays(weekStart, 6)) })}
        actions={
          <>
            <Button variant="outline" size="icon-sm" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label={t('weekly.previous')}>
              <Prev className="size-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), 1))}>
              {t('weekly.current')}
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label={t('weekly.next')}>
              <Next className="size-4" />
            </Button>
          </>
        }
      />
      <CardBody>
        {isLoading ? (
          <SkeletonLines lines={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : data ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <StatusBadge type="TimesheetStatus" value={data.status} />
                <span className="num text-2xl font-bold">{formatHours(data.totalHours)}</span>
              </div>
              {canSubmit && (
                <Button icon={<Send className="size-4" />} loading={submit.isPending} onClick={() => submit.mutate(weekStartValue)}>
                  {data.status === 'Rejected' ? t('weekly.resubmit') : t('weekly.submit')}
                </Button>
              )}
            </div>
            {data.reviewerFeedback && (
              <div className={`rounded-xl border p-3.5 text-sm ${data.status === 'Rejected' ? 'border-danger/25 bg-danger-soft' : 'border-success/25 bg-success-soft'}`}>
                <p className="font-semibold">{t('weekly.feedbackFrom', { name: data.reviewedByName ?? '' })}</p>
                <p className="mt-1 whitespace-pre-wrap">{data.reviewerFeedback}</p>
              </div>
            )}
            <BarChartCard
              data={Array.from({ length: 7 }, (_, index) => {
                const day = addDays(weekStart, index)
                const value = toDateOnly(day)
                const minutes = data.days.find((item) => item.date === value)?.totalMinutes ?? 0
                return { day: value, hours: Math.round((minutes / 60) * 10) / 10 }
              })}
              xKey="day"
              xFormatter={(value) => formatWeekday(parseDateOnly(value))}
              series={[{ key: 'hours', label: t('weekly.hours') }]}
              valueFormatter={formatHours}
              height={240}
            />
            <p className="text-2xs text-subtle">{t('weekly.hint')}</p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  )
}

const TimesheetsTab = ({ canApprove }: { canApprove: boolean }) => {
  const { t } = useTranslation('time')
  const { t: te } = useTranslation('enums')
  const user = useCurrentUser()
  const list = useListState<{ employeeId: string; status: string }>({})
  const { filters } = list.state
  const { data, isLoading, isFetching, error, refetch } = useTimesheets({ ...list.query, employeeId: filters.employeeId || undefined, status: (filters.status || undefined) as TimesheetStatus | undefined })
  const { approve, reject } = useTimesheetActions()
  const [decision, setDecision] = useState<{ sheet: Timesheet; approve: boolean } | null>(null)
  const [feedback, setFeedback] = useState('')
  const columns: Column<Timesheet>[] = [
    { key: 'employee', header: t('fields.employee'), cell: (row) => <AvatarWithName name={row.employeeName} size="xs" /> },
    { key: 'period', header: t('fields.period'), cell: (row) => `${formatDate(row.periodStart)} – ${formatDate(row.periodEnd)}` },
    { key: 'hours', header: t('fields.total'), cell: (row) => <span className="num font-semibold">{formatHours(row.totalHours)}</span> },
    { key: 'status', header: t('fields.status'), cell: (row) => <StatusBadge type="TimesheetStatus" value={row.status} /> },
    { key: 'submitted', header: t('fields.submittedAt'), cell: (row) => formatDateTime(row.submittedAt), hideBelow: 'lg' },
    { key: 'reviewer', header: t('fields.reviewer'), cell: (row) => row.reviewedByName ?? '—', hideBelow: 'xl' },
    {
      key: 'actions',
      header: '',
      align: 'end',
      cell: (row) =>
        canApprove && row.status === 'Submitted' && row.employeeId !== user?.employeeId ? (
          <span className="inline-flex gap-1">
            <Button size="sm" variant="soft" icon={<CheckCircle2 className="size-4" />} onClick={() => setDecision({ sheet: row, approve: true })}>
              {t('common:actions.approve')}
            </Button>
            <Button size="sm" variant="ghost" icon={<XCircle className="size-4" />} onClick={() => setDecision({ sheet: row, approve: false })} className="text-danger hover:bg-danger-soft">
              {t('common:actions.reject')}
            </Button>
          </span>
        ) : null,
    },
  ]
  const pending = decision?.approve ? approve : reject
  return (
    <Card>
      <FilterBar
        activeCount={list.activeFilterCount}
        onReset={list.reset}
        filters={
          <>
            <EmployeeSelect value={filters.employeeId || null} onChange={(value) => list.setFilter('employeeId', value ?? undefined)} placeholder={t('filters.anyEmployee')} />
            <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={timesheetStatuses.filter((value) => value !== 'Draft').map((value) => ({ value, label: te(`TimesheetStatus.${value}`) }))} />
          </>
        }
      />
      <DataTable columns={columns} rows={data?.items} rowKey={(row) => row.id} loading={isLoading || isFetching} error={error} onRetry={() => void refetch()} page={data} onPageChange={list.setPage} empty={<EmptyState compact title={t('timesheets.empty')} />} />
      <Dialog
        open={decision !== null}
        onClose={() => setDecision(null)}
        title={decision?.approve ? t('timesheets.approveTitle') : t('timesheets.rejectTitle')}
        description={decision ? t('timesheets.decisionFor', { name: decision.sheet.employeeName, from: formatDate(decision.sheet.periodStart), hours: formatHours(decision.sheet.totalHours) }) : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setDecision(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant={decision?.approve ? 'success' : 'danger'}
              loading={pending.isPending}
              onClick={() =>
                decision &&
                pending.mutate(
                  { id: decision.sheet.id, feedback: feedback.trim() || null },
                  {
                    onSuccess: () => {
                      setDecision(null)
                      setFeedback('')
                    },
                  },
                )
              }
            >
              {decision?.approve ? t('common:actions.approve') : t('common:actions.reject')}
            </Button>
          </>
        }
      >
        <Textarea rows={3} value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} placeholder={t('timesheets.feedback')} aria-label={t('timesheets.feedback')} />
      </Dialog>
    </Card>
  )
}

const TimeTrackingPage = () => {
  const { t } = useTranslation('time')
  const { can } = usePermissions()
  const user = useCurrentUser()
  const canApprove = can(Permissions.TimeTracking.Approve)
  const tabs = [
    { key: 'entries', label: t('tabs.entries') },
    { key: 'weekly', label: t('tabs.weekly'), hidden: !user?.employeeId },
    { key: 'timesheets', label: canApprove ? t('tabs.approvals') : t('tabs.timesheets') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'entries')
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} />
      <div className="space-y-6">
        {user?.employeeId && <ActiveTimerCard />}
        <Tabs items={tabs} value={tab} onChange={setTab} />
        {tab === 'entries' && <EntriesTab canSeeOthers={can(Permissions.TimeTracking.View) || canApprove} />}
        {tab === 'weekly' && <WeeklyTab />}
        {tab === 'timesheets' && <TimesheetsTab canApprove={canApprove} />}
      </div>
    </div>
  )
}

export default TimeTrackingPage
