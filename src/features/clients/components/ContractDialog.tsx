import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { contractStatuses } from '@/shared/constants/enums'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { contractSchema, type ContractForm } from '@/features/clients/schemas/clientSchemas'
import { useSaveContract } from '@/features/clients/hooks/useClients'
import type { ClientContract } from '@/features/clients/types'
import { todayDateOnly } from '@/shared/utils/format'

export const ContractDialog = ({ clientId, contract, open, onClose }: { clientId: string; contract?: ClientContract; open: boolean; onClose: () => void }) => {
  const { t } = useTranslation('clients')
  const { t: te } = useTranslation('enums')
  const schema = useMemo(() => contractSchema(t), [t])
  const save = useSaveContract(clientId, contract?.id)
  const { register, handleSubmit, formState, reset, setError } = useForm<ContractForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['title', 'contractNumber', 'startDate', 'endDate', 'value', 'currency', 'status', 'notes'])
  useEffect(() => {
    if (open)
      reset({
        title: contract?.title ?? '',
        contractNumber: contract?.contractNumber ?? '',
        startDate: contract?.startDate ?? todayDateOnly(),
        endDate: contract?.endDate ?? '',
        value: contract ? String(contract.value) : '',
        currency: contract?.currency ?? 'SAR',
        status: contract?.status ?? 'Draft',
        notes: contract?.notes ?? '',
      })
  }, [open, contract, reset])
  const errors = formState.errors
  const submit = handleSubmit((values) =>
    save.mutate(
      { ...values, endDate: values.endDate || null, value: Number(values.value), currency: values.currency.toUpperCase(), notes: values.notes || null },
      { onSuccess: onClose, onError: applyServerErrors },
    ),
  )
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={contract ? t('contracts.edit') : t('contracts.add')}
      dismissible={!save.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="contract-form" loading={save.isPending}>
            {t('common:actions.save')}
          </Button>
        </>
      }
    >
      <form id="contract-form" onSubmit={(event) => void submit(event)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label={t('contracts.title')} error={errors.title?.message} required className="sm:col-span-2">
          <Input data-autofocus {...register('title')} />
        </FormField>
        <FormField label={t('contracts.number')} error={errors.contractNumber?.message} required>
          <Input dir="ltr" {...register('contractNumber')} />
        </FormField>
        <FormField label={t('common:fields.status')} error={errors.status?.message} required>
          <Select options={contractStatuses.map((value) => ({ value, label: te(`ContractStatus.${value}`) }))} {...register('status')} />
        </FormField>
        <FormField label={t('contracts.start')} error={errors.startDate?.message} required>
          <Input type="date" {...register('startDate')} />
        </FormField>
        <FormField label={t('contracts.end')} error={errors.endDate?.message}>
          <Input type="date" {...register('endDate')} />
        </FormField>
        <FormField label={t('contracts.value')} error={errors.value?.message} required>
          <Input type="number" inputMode="decimal" min={0} step="0.01" dir="ltr" {...register('value')} />
        </FormField>
        <FormField label={t('contracts.currency')} error={errors.currency?.message} required hint={t('contracts.currencyHint')}>
          <Input dir="ltr" maxLength={3} className="uppercase" {...register('currency')} />
        </FormField>
        <FormField label={t('common:fields.notes')} error={errors.notes?.message} className="sm:col-span-2">
          <Textarea rows={3} {...register('notes')} />
        </FormField>
      </form>
    </Dialog>
  )
}
