import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Clock3, LogIn, LogOut } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Input } from '@/shared/components/Inputs'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Skeleton } from '@/shared/components/Feedback'
import { useAttendanceActions, useTodayAttendance } from '@/features/attendance/hooks/useAttendance'
import { formatDate, formatDuration, formatMinutes, formatTime } from '@/shared/utils/format'

export const TodayCard = () => {
  const { t } = useTranslation('attendance')
  const { data: today, isLoading } = useTodayAttendance()
  const actions = useAttendanceActions()
  const [notes, setNotes] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const open = Boolean(today && !today.checkOutAt)
  useEffect(() => {
    if (!open) return
    const handle = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(handle)
  }, [open])
  const elapsedSeconds = today && open ? (now - Date.parse(today.checkInAt)) / 1000 : 0
  return (
    <Card className="overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col justify-center gap-2 bg-gradient-to-br from-primary to-[#312e81] p-6 text-white dark:from-[#2b2f7a] dark:to-[#151a3a]">
          <p className="text-sm text-white/75">{formatDate(new Date(), 'long')}</p>
          {isLoading ? (
            <Skeleton className="h-10 w-40 opacity-30" />
          ) : open ? (
            <>
              <p className="num text-4xl font-bold tracking-tight" aria-live="off">{formatDuration(elapsedSeconds)}</p>
              <p className="text-sm text-white/80">{t('today.since', { time: formatTime(today?.checkInAt) })}</p>
            </>
          ) : today ? (
            <>
              <p className="num text-4xl font-bold tracking-tight">{formatMinutes(today.workedMinutes)}</p>
              <p className="text-sm text-white/80">{t('today.completed', { from: formatTime(today.checkInAt), to: formatTime(today.checkOutAt) })}</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold">{t('today.notCheckedIn')}</p>
              <p className="text-sm text-white/80">{t('today.notCheckedInHint')}</p>
            </>
          )}
        </div>
        <CardBody className="flex flex-col justify-center gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Clock3 className="size-5 text-primary" />
            <h2 className="text-base font-semibold">{t('today.title')}</h2>
            {today && <StatusBadge type="AttendanceStatus" value={today.status} />}
          </div>
          {today && (today.lateMinutes > 0 || today.earlyDepartureMinutes > 0) && (
            <p className="text-sm text-warning">
              {today.lateMinutes > 0 && t('today.late', { duration: formatMinutes(today.lateMinutes) })}
              {today.lateMinutes > 0 && today.earlyDepartureMinutes > 0 && ' · '}
              {today.earlyDepartureMinutes > 0 && t('today.early', { duration: formatMinutes(today.earlyDepartureMinutes) })}
            </p>
          )}
          {(!today || open) && (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} placeholder={t('today.notes')} aria-label={t('today.notes')} className="sm:flex-1" />
              {open ? (
                <Button variant="danger" size="lg" icon={<LogOut className="size-5" />} loading={actions.checkOut.isPending} onClick={() => actions.checkOut.mutate(notes.trim() || null, { onSuccess: () => setNotes('') })}>
                  {t('today.checkOut')}
                </Button>
              ) : (
                <Button variant="success" size="lg" icon={<LogIn className="size-5" />} loading={actions.checkIn.isPending} onClick={() => actions.checkIn.mutate(notes.trim() || null, { onSuccess: () => setNotes('') })}>
                  {t('today.checkIn')}
                </Button>
              )}
            </div>
          )}
          {today?.notes && <p className="text-2xs text-muted">{t('today.recordedNotes', { notes: today.notes })}</p>}
        </CardBody>
      </div>
    </Card>
  )
}
