import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { useAttendanceActions } from '@/features/attendance/hooks/useAttendance'
import type { AttendanceRecord } from '@/features/attendance/types'
import { fromLocalInputValue, toLocalInputValue } from '@/shared/utils/format'

export const CorrectionDialog = ({ record, onClose }: { record: AttendanceRecord | null; onClose: () => void }) => {
  const { t } = useTranslation('attendance')
  const { correct } = useAttendanceActions()
  const schema = useMemo(
    () =>
      z
        .object({ checkInAt: z.string().min(1, t('validation:required')), checkOutAt: z.string(), reason: z.string().trim().min(1, t('validation:required')).max(500, t('validation:maxLength', { max: 500 })) })
        .refine((value) => !value.checkOutAt || value.checkOutAt > value.checkInAt, { path: ['checkOutAt'], message: t('validation:endAfterStartTime') }),
    [t],
  )
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })
  useEffect(() => {
    if (record) reset({ checkInAt: toLocalInputValue(record.checkInAt), checkOutAt: toLocalInputValue(record.checkOutAt), reason: '' })
  }, [record, reset])
  if (!record) return null
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('correction.title')}
      description={t('correction.description', { name: record.employeeName })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="attendance-correction" loading={correct.isPending}>
            {t('common:actions.save')}
          </Button>
        </>
      }
    >
      <form
        id="attendance-correction"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((values) =>
          correct.mutate(
            { id: record.id, request: { checkInAt: fromLocalInputValue(values.checkInAt) ?? record.checkInAt, checkOutAt: fromLocalInputValue(values.checkOutAt), reason: values.reason } },
            { onSuccess: onClose },
          ),
        )}
      >
        <FormField label={t('fields.checkIn')} error={formState.errors.checkInAt?.message} required>
          <Input type="datetime-local" {...register('checkInAt')} />
        </FormField>
        <FormField label={t('fields.checkOut')} error={formState.errors.checkOutAt?.message}>
          <Input type="datetime-local" {...register('checkOutAt')} />
        </FormField>
        <FormField label={t('correction.reason')} error={formState.errors.reason?.message} required className="sm:col-span-2" hint={t('correction.audited')}>
          <Textarea rows={3} {...register('reason')} />
        </FormField>
      </form>
    </Dialog>
  )
}
