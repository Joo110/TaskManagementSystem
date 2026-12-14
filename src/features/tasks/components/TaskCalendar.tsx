import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { MonthCalendar, monthGridRange } from '@/shared/components/MonthCalendar'
import { useTaskList } from '@/features/tasks/hooks/useTasks'
import type { TaskQuery } from '@/features/tasks/types'
import { formatNumber } from '@/shared/utils/format'

export const TaskCalendar = ({ query }: { query: TaskQuery }) => {
  const { t } = useTranslation('tasks')
  const navigate = useNavigate()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const { start, end } = monthGridRange(month)
  const endOfRange = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59)
  const { data, isFetching } = useTaskList({ ...query, dueFrom: start.toISOString(), dueTo: endOfRange.toISOString(), pageNumber: 1, pageSize: 100, sortBy: 'dueDate', sortDirection: 'Asc' })
  const events = (data?.items ?? [])
    .filter((task) => task.dueDate)
    .map((task) => ({
      id: task.id,
      date: new Date(task.dueDate ?? ''),
      label: `${task.key} ${task.title}`,
      tone: task.status === 'Completed' ? ('success' as const) : task.isOverdue ? ('danger' as const) : task.status === 'Blocked' ? ('warning' as const) : ('primary' as const),
      onClick: () => navigate(`/tasks/${task.id}`),
    }))
  return (
    <MonthCalendar
      month={month}
      onMonthChange={setMonth}
      events={events}
      loading={isFetching}
      toolbar={data && <span className="text-2xs text-muted">{data.totalCount > data.items.length ? t('calendar.truncated', { shown: formatNumber(data.items.length), total: formatNumber(data.totalCount) }) : t('calendar.count', { count: data.totalCount })}</span>}
    />
  )
}
