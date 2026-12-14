import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CalendarDays, List, MapPin, Plus, Video } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { SearchInput } from '@/shared/components/SearchInput'
import { Checkbox, Select } from '@/shared/components/Inputs'
import { SegmentedControl } from '@/shared/components/Tabs'
import { MonthCalendar, monthGridRange } from '@/shared/components/MonthCalendar'
import { ClientSelect, ProjectSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useMeetingList } from '@/features/meetings/hooks/useMeetings'
import { meetingStatuses, type MeetingStatus } from '@/shared/constants/enums'
import type { MeetingListItem } from '@/features/meetings/types'
import { formatDate, formatNumber, formatTime } from '@/shared/utils/format'

const MeetingsPage = () => {
  const { t } = useTranslation('meetings')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const list = useListState<{ view: string; status: string; projectId: string; clientId: string; mine: string }>({ sortBy: 'startsAt', sortDirection: 'Desc' })
  const { filters } = list.state
  const view = filters.view === 'list' ? 'list' : 'calendar'
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const { start, end } = monthGridRange(month)
  const common = {
    status: (filters.status || undefined) as MeetingStatus | undefined,
    projectId: filters.projectId || undefined,
    clientId: filters.clientId || undefined,
    onlyMine: filters.mine === 'true' || undefined,
    search: list.state.search || undefined,
  }
  const listQuery = useMeetingList({ ...list.query, ...common }, view === 'list')
  const calendarQuery = useMeetingList({ ...common, from: start.toISOString(), to: new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59).toISOString(), pageNumber: 1, pageSize: 100, sortBy: 'startsAt', sortDirection: 'Asc' }, view === 'calendar')
  const columns: Column<MeetingListItem>[] = [
    { key: 'title', header: t('fields.title'), sortKey: 'title', cell: (row) => <div className="min-w-0 max-w-md"><p className="truncate font-medium">{row.title}</p><p className="truncate text-2xs text-muted">{[row.projectName, row.clientName].filter(Boolean).join(' · ') || t('internal')}</p></div> },
    { key: 'when', header: t('fields.startsAt'), sortKey: 'startsAt', cell: (row) => <div><p>{formatDate(row.startsAt)}</p><p className="num text-2xs text-muted">{formatTime(row.startsAt)} – {formatTime(row.endsAt)}</p></div> },
    { key: 'where', header: t('fields.location'), cell: (row) => <span className="inline-flex items-center gap-1.5 text-muted">{row.meetingUrl ? <Video className="size-4" /> : <MapPin className="size-4" />}{row.location ?? t('online')}</span>, hideBelow: 'lg' },
    { key: 'organizer', header: t('fields.organizer'), cell: (row) => row.organizerName, hideBelow: 'md' },
    { key: 'participants', header: t('fields.participants'), cell: (row) => <span className="num">{formatNumber(row.participantCount)}</span>, hideBelow: 'xl' },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <StatusBadge type="MeetingStatus" value={row.status} /> },
  ]
  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          <>
            <SegmentedControl
              value={view}
              onChange={(next) => list.setFilter('view', next === 'calendar' ? undefined : next)}
              options={[
                { value: 'calendar', label: t('views.calendar'), icon: <CalendarDays className="size-4" /> },
                { value: 'list', label: t('views.list'), icon: <List className="size-4" /> },
              ]}
            />
            <ButtonLink to="/meetings/new" icon={<Plus className="size-4" />}>
              {t('create')}
            </ButtonLink>
          </>
        }
      />
      <Card>
        <FilterBar
          search={<SearchInput value={list.state.search} onChange={list.setSearch} />}
          activeCount={[filters.status, filters.projectId, filters.clientId, filters.mine].filter(Boolean).length}
          onReset={() => list.setFilters({ status: undefined, projectId: undefined, clientId: undefined, mine: undefined })}
          filters={
            <>
              <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={meetingStatuses.map((value) => ({ value, label: te(`MeetingStatus.${value}`) }))} />
              <ProjectSelect value={filters.projectId || null} onChange={(value) => list.setFilter('projectId', value ?? undefined)} placeholder={t('filters.anyProject')} />
              <ClientSelect value={filters.clientId || null} onChange={(value) => list.setFilter('clientId', value ?? undefined)} placeholder={t('filters.anyClient')} />
              <div className="flex h-10 items-center">
                <Checkbox id="only-mine" checked={filters.mine === 'true'} onChange={(event) => list.setFilter('mine', event.target.checked ? 'true' : undefined)} label={t('filters.onlyMine')} />
              </div>
            </>
          }
        />
        {view === 'calendar' ? (
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            loading={calendarQuery.isFetching}
            events={(calendarQuery.data?.items ?? []).map((meeting) => ({
              id: meeting.id,
              date: new Date(meeting.startsAt),
              label: `${formatTime(meeting.startsAt)} ${meeting.title}`,
              tone: meeting.status === 'Cancelled' ? ('neutral' as const) : meeting.status === 'Completed' ? ('success' as const) : ('primary' as const),
              onClick: () => navigate(`/meetings/${meeting.id}`),
            }))}
          />
        ) : (
          <DataTable
            columns={columns}
            rows={listQuery.data?.items}
            rowKey={(row) => row.id}
            loading={listQuery.isLoading || listQuery.isFetching}
            error={listQuery.error}
            onRetry={() => void listQuery.refetch()}
            sortBy={list.state.sortBy}
            sortDirection={list.state.sortDirection}
            onSort={list.setSort}
            onRowClick={(row) => navigate(`/meetings/${row.id}`)}
            page={listQuery.data}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            empty={<EmptyState icon={<CalendarDays className="size-6" />} title={t('empty')} />}
            mobileCard={(row) => (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.title}</p>
                  <p className="text-2xs text-muted">{formatDate(row.startsAt)} · {formatTime(row.startsAt)}</p>
                </div>
                <StatusBadge type="MeetingStatus" value={row.status} />
              </div>
            )}
          />
        )}
      </Card>
    </div>
  )
}

export default MeetingsPage
