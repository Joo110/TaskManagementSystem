import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { addDays, formatMonthYear, formatNumber, formatWeekday, isSameDay, startOfWeek } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

export interface CalendarEvent {
  id: string
  date: Date
  label: string
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'info'
  onClick?: () => void
}

const eventTones = {
  primary: 'bg-primary-soft text-primary-soft-foreground',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-3 text-muted',
  info: 'bg-info-soft text-info',
}

export const monthGridRange = (month: Date) => {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = startOfWeek(first, 0)
  const end = addDays(start, 41)
  return { start, end }
}

export const MonthCalendar = ({ month, onMonthChange, events, loading, toolbar }: { month: Date; onMonthChange: (month: Date) => void; events: CalendarEvent[]; loading?: boolean; toolbar?: ReactNode }) => {
  const { t, i18n } = useTranslation()
  const rtl = i18n.dir() === 'rtl'
  const { start } = monthGridRange(month)
  const days = Array.from({ length: 42 }, (_, index) => addDays(start, index))
  const today = new Date()
  const Prev = rtl ? ChevronRight : ChevronLeft
  const Next = rtl ? ChevronLeft : ChevronRight
  return (
    <div className={cn(loading && 'opacity-70')}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label={t('calendar.previousMonth')}>
            <Prev className="size-4" />
          </Button>
          <h3 className="min-w-36 text-center text-base font-semibold">{formatMonthYear(month)}</h3>
          <Button variant="outline" size="icon-sm" onClick={() => onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label={t('calendar.nextMonth')}>
            <Next className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onMonthChange(new Date(today.getFullYear(), today.getMonth(), 1))}>
            {t('calendar.today')}
          </Button>
        </div>
        {toolbar}
      </div>
      <div className="relative scrollbar-thin overflow-x-auto">
        <div className="grid min-w-[720px] grid-cols-7">
          {days.slice(0, 7).map((day) => (
            <div key={day.toISOString()} className="border-b border-border bg-surface-2 px-2 py-2 text-center text-2xs font-semibold text-muted">
              {formatWeekday(day)}
            </div>
          ))}
          {days.map((day) => {
            const inMonth = day.getMonth() === month.getMonth()
            const dayEvents = events.filter((event) => isSameDay(event.date, day))
            return (
              <div key={day.toISOString()} className={cn('min-h-28 border-e border-b border-border p-1.5 [&:nth-child(7n)]:border-e-0', !inMonth && 'bg-surface-2/60')}>
                <div className="mb-1 flex justify-end">
                  <span
                    className={cn(
                      'num flex size-6 items-center justify-center rounded-full text-2xs font-medium',
                      isSameDay(day, today) ? 'bg-primary text-primary-foreground' : inMonth ? 'text-foreground' : 'text-subtle',
                    )}
                  >
                    {formatNumber(day.getDate())}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={event.onClick}
                      title={event.label}
                      className={cn('block w-full truncate rounded px-1.5 py-0.5 text-start text-[0.7rem] font-medium hover:brightness-95', eventTones[event.tone ?? 'primary'])}
                    >
                      {event.label}
                    </button>
                  ))}
                  {dayEvents.length > 3 && <p className="px-1 text-[0.7rem] text-muted">{t('calendar.more', { count: dayEvents.length - 3 })}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
