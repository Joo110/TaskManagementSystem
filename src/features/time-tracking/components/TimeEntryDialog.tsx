import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { TaskSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { useTimeEntryActions } from '@/features/time-tracking/hooks/useTimeTracking'
import type { TimeEntry } from '@/features/time-tracking/types'
import { fromLocalInputValue, toLocalInputValue } from '@/shared/utils/format'

export const TimeEntryDialog = ({ open, entry, onClose }: { open: boolean; entry?: TimeEntry; onClose: () => void }) => {
  const { t } = useTranslation('time')
  const { save } = useTimeEntryActions()
  const schema = useMemo(
    () =>
      z
        .object({
          taskId: z.string().nullable().refine((value) => Boolean(value), t('validation:required')),
          startedAt: z.string().min(1, t('validation:required')),
          endedAt: z.string().min(1, t('validation:required')),
          description: z.string().max(1000, t('validation:maxLength', { max: 1000 })),
        })
        .refine((value) => value.endedAt > value.startedAt, { path: ['endedAt'], message: t('validation:endAfterStartTime') })
        .refine((value) => new Date(value.endedAt).getTime() - new Date(value.startedAt).getTime() <= 24 * 3600 * 1000, { path: ['endedAt'], message: t('entries.maxDuration') }),
    [t],
  )
  const { register, handleSubmit, control, formState, reset, setError } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['taskId', 'startedAt', 'endedAt', 'description'])
  useEffect(() => {
    if (open) reset({ taskId: entry?.taskId ?? null, startedAt: toLocalInputValue(entry?.startedAt), endedAt: toLocalInputValue(entry?.endedAt), description: entry?.description ?? '' })
  }, [open, entry, reset])
  const errors = formState.errors
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={entry ? t('entries.edit') : t('entries.add')}
      description={t('entries.hint')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="time-entry" loading={save.isPending}>
            {t('common:actions.save')}
          </Button>
        </>
      }
    >
      <form
        id="time-entry"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((values) =>
          save.mutate(
            { id: entry?.id, request: { taskId: values.taskId ?? '', startedAt: fromLocalInputValue(values.startedAt) ?? '', endedAt: fromLocalInputValue(values.endedAt) ?? '', description: values.description.trim() || null } },
            { onSuccess: onClose, onError: applyServerErrors },
          ),
        )}
      >
        <FormField label={t('fields.task')} error={errors.taskId?.message} required className="sm:col-span-2">
          <Controller control={control} name="taskId" render={({ field }) => <TaskSelect value={field.value} onChange={field.onChange} selectedLabel={entry ? `${entry.taskKey} · ${entry.taskTitle}` : undefined} clearable={false} />} />
        </FormField>
        <FormField label={t('fields.start')} error={errors.startedAt?.message} required>
          <Input type="datetime-local" {...register('startedAt')} />
        </FormField>
        <FormField label={t('fields.end')} error={errors.endedAt?.message} required>
          <Input type="datetime-local" {...register('endedAt')} />
        </FormField>
        <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2">
          <Textarea rows={3} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
