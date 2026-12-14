import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Play, Square, Timer } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Dialog } from '@/shared/components/Overlay'
import { FormField } from '@/shared/components/FormField'
import { Textarea } from '@/shared/components/Inputs'
import { Skeleton } from '@/shared/components/Feedback'
import { TaskSelect } from '@/shared/components/EntitySelects'
import { useActiveTimer, useTimerActions } from '@/features/time-tracking/hooks/useTimeTracking'
import { formatDuration, formatTime } from '@/shared/utils/format'

export const ActiveTimerCard = () => {
  const { t } = useTranslation('time')
  const { data: timer, isLoading } = useActiveTimer()
  const actions = useTimerActions()
  const [now, setNow] = useState(() => Date.now())
  const [starting, setStarting] = useState(false)
  const [taskId, setTaskId] = useState<string | null>(null)
  const [description, setDescription] = useState('')
  useEffect(() => {
    if (!timer) return
    const handle = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(handle)
  }, [timer])
  const elapsed = timer ? (now - Date.parse(timer.startedAt)) / 1000 : 0
  return (
    <Card>
      <CardBody className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className={`flex size-14 items-center justify-center rounded-2xl ${timer ? 'bg-success-soft text-success' : 'bg-surface-3 text-subtle'}`}>
            <Timer className={`size-7 ${timer ? 'animate-pulse' : ''}`} />
          </span>
          <div className="min-w-0">
            {isLoading ? (
              <Skeleton className="h-8 w-40" />
            ) : timer ? (
              <>
                <p className="num text-3xl font-bold tracking-tight">{formatDuration(elapsed)}</p>
                <p className="truncate text-sm text-muted">
                  <Link to={`/tasks/${timer.taskId}`} className="font-mono font-semibold text-primary" dir="ltr">
                    {timer.taskKey}
                  </Link>{' '}
                  {timer.taskTitle} · {t('timer.since', { time: formatTime(timer.startedAt) })}
                </p>
                {timer.description && <p className="truncate text-2xs text-subtle">{timer.description}</p>}
              </>
            ) : (
              <>
                <p className="text-lg font-semibold">{t('timer.idle')}</p>
                <p className="text-sm text-muted">{t('timer.idleHint')}</p>
              </>
            )}
          </div>
        </div>
        {timer ? (
          <Button variant="danger" size="lg" icon={<Square className="size-4" />} loading={actions.stop.isPending} onClick={() => actions.stop.mutate()}>
            {t('timer.stop')}
          </Button>
        ) : (
          <Button size="lg" icon={<Play className="size-4" />} onClick={() => setStarting(true)} disabled={isLoading}>
            {t('timer.start')}
          </Button>
        )}
      </CardBody>
      <Dialog
        open={starting}
        onClose={() => setStarting(false)}
        title={t('timer.start')}
        footer={
          <>
            <Button variant="outline" onClick={() => setStarting(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              disabled={!taskId}
              loading={actions.start.isPending}
              onClick={() =>
                taskId &&
                actions.start.mutate(
                  { taskId, description: description.trim() || null },
                  {
                    onSuccess: () => {
                      setStarting(false)
                      setTaskId(null)
                      setDescription('')
                    },
                  },
                )
              }
            >
              {t('timer.start')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label={t('fields.task')} required>
            <TaskSelect value={taskId} onChange={setTaskId} />
          </FormField>
          <FormField label={t('fields.description')}>
            <Textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} />
          </FormField>
        </div>
      </Dialog>
    </Card>
  )
}
