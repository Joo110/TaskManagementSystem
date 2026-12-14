import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Pencil } from 'lucide-react'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { FormField } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { leaveTypes, type LeaveType } from '@/shared/constants/enums'
import { leaveSchema, type LeaveForm } from '@/features/leave-requests/schemas/leaveSchema'
import { useLeaveActions, useLeaveBalances } from '@/features/leave-requests/hooks/useLeaveRequests'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'
import { formatNumber, todayDateOnly } from '@/shared/utils/format'

export const LeaveRequestDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { t } = useTranslation('leave')
  const { t: te } = useTranslation('enums')
  const { submit } = useLeaveActions()
  const schema = useMemo(() => leaveSchema(t), [t])
  const { register, handleSubmit, reset, formState, setError } = useForm<LeaveForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['type', 'startDate', 'endDate', 'reason'])
  useEffect(() => {
    if (open) reset({ type: 'Annual', startDate: todayDateOnly(), endDate: todayDateOnly(), reason: '' })
  }, [open, reset])
  const errors = formState.errors
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('new')}
      description={t('newHint')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="leave-form" loading={submit.isPending}>
            {t('submit')}
          </Button>
        </>
      }
    >
      <form
        id="leave-form"
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((values) =>
          submit.mutate(values, {
            onSuccess: onClose,
            onError: (error) => {
              if (!applyServerErrors(error) || !isApiError(error)) {
                const described = describeError(error)
                toast.error(described.title, described.description)
              }
            },
          }),
        )}
      >
        <FormField label={t('fields.type')} error={errors.type?.message} required className="sm:col-span-2">
          <Select options={leaveTypes.map((value) => ({ value, label: te(`LeaveType.${value}`) }))} {...register('type')} />
        </FormField>
        <FormField label={t('fields.startDate')} error={errors.startDate?.message} required>
          <Input type="date" {...register('startDate')} />
        </FormField>
        <FormField label={t('fields.endDate')} error={errors.endDate?.message} required>
          <Input type="date" {...register('endDate')} />
        </FormField>
        <FormField label={t('fields.reason')} error={errors.reason?.message} required className="sm:col-span-2" hint={t('reasonHint')}>
          <Textarea rows={4} {...register('reason')} />
        </FormField>
      </form>
    </Dialog>
  )
}

export const LeaveBalancesCard = ({ employeeId, canManage, title }: { employeeId: string; canManage: boolean; title?: string }) => {
  const { t } = useTranslation('leave')
  const { t: te } = useTranslation('enums')
  const [year, setYear] = useState(new Date().getFullYear())
  const { data, isLoading, error, refetch } = useLeaveBalances(employeeId, year)
  const { setBalance } = useLeaveActions()
  const [editing, setEditing] = useState<{ type: LeaveType; days: string } | null>(null)
  return (
    <Card>
      <CardHeader
        title={title ?? t('balances.title')}
        description={t('balances.hint')}
        actions={
          <div className="w-28">
            <Select aria-label={t('balances.year')} value={String(year)} onChange={(event) => setYear(Number(event.target.value))} options={[-1, 0, 1].map((offset) => ({ value: String(new Date().getFullYear() + offset), label: String(new Date().getFullYear() + offset) }))} />
          </div>
        }
      />
      <CardBody>
        {isLoading ? (
          <SkeletonLines lines={4} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.length === 0 ? (
          <EmptyState compact title={t('balances.empty')} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((balance) => {
              const used = balance.entitledDays > 0 ? ((balance.usedDays + balance.pendingDays) / balance.entitledDays) * 100 : 0
              return (
                <li key={balance.type} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{te(`LeaveType.${balance.type}`)}</p>
                    {canManage && (
                      <button type="button" onClick={() => setEditing({ type: balance.type, days: String(balance.entitledDays) })} className="rounded p-1 text-subtle hover:bg-surface-3 hover:text-foreground" aria-label={t('balances.edit')}>
                        <Pencil className="size-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="num mt-2 text-2xl font-bold">
                    {formatNumber(balance.remainingDays, 1)}
                    <span className="ms-1 text-sm font-normal text-muted">/ {formatNumber(balance.entitledDays, 1)} {t('common:units.days')}</span>
                  </p>
                  <ProgressBar value={used} className="mt-3" tone={used > 90 ? 'warning' : 'primary'} />
                  <p className="mt-2 text-2xs text-muted">{t('balances.breakdown', { used: formatNumber(balance.usedDays, 1), pending: formatNumber(balance.pendingDays, 1) })}</p>
                </li>
              )
            })}
          </ul>
        )}
      </CardBody>
      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={t('balances.edit')}
        description={editing ? `${te(`LeaveType.${editing.type}`)} · ${year}` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              loading={setBalance.isPending}
              disabled={!editing || editing.days === '' || Number(editing.days) < 0 || Number(editing.days) > 365}
              onClick={() => editing && setBalance.mutate({ employeeId, year, type: editing.type, entitledDays: Number(editing.days) }, { onSuccess: () => setEditing(null) })}
            >
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <FormField label={t('balances.entitled')} hint={t('balances.entitledHint')}>
          <Input type="number" min={0} max={365} step="0.5" dir="ltr" value={editing?.days ?? ''} onChange={(event) => editing && setEditing({ ...editing, days: event.target.value })} />
        </FormField>
      </Dialog>
    </Card>
  )
}
