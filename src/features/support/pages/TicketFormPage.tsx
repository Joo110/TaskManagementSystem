import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { AssetSelect, DepartmentSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { priorities, ticketCategories } from '@/shared/constants/enums'
import { ticketSchema, type TicketForm } from '@/features/support/schemas/ticketSchema'
import { useSaveTicket, useTicket } from '@/features/support/hooks/useSupport'
import type { TicketDetails } from '@/features/support/types'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'

const TicketFormView = ({ ticket }: { ticket?: TicketDetails }) => {
  const { t } = useTranslation('support')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const save = useSaveTicket(ticket?.id)
  const schema = useMemo(() => ticketSchema(t), [t])
  const { register, handleSubmit, control, formState, setError } = useForm<TicketForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: ticket?.title ?? '',
      description: ticket?.description ?? '',
      category: ticket?.category ?? 'Other',
      priority: ticket?.priority ?? 'Medium',
      departmentId: ticket?.departmentId ?? null,
      relatedEmployeeId: ticket?.relatedEmployeeId ?? null,
      relatedAssetId: ticket?.relatedAssetId ?? null,
    },
  })
  const applyServerErrors = useServerErrors(setError, ['title', 'description', 'category', 'priority', 'departmentId', 'relatedEmployeeId', 'relatedAssetId'])
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync(ticket ? { ...values, concurrencyStamp: ticket.concurrencyStamp } : values)
      navigate(`/support/${saved.id}`)
    } catch (error) {
      if (!applyServerErrors(error)) {
        const described = describeError(error)
        toast.error(described.title, described.description)
      }
    }
  })
  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <Card>
        <CardBody className="p-5 sm:p-7">
          <FormSection title={t('form.problem')} description={t('form.problemHint')}>
            <FormField label={t('fields.title')} error={errors.title?.message} required className="sm:col-span-2">
              <Input {...register('title')} />
            </FormField>
            <FormField label={t('fields.description')} error={errors.description?.message} required className="sm:col-span-2" hint={t('form.descriptionHint')}>
              <Textarea rows={7} {...register('description')} />
            </FormField>
            <FormField label={t('fields.category')} error={errors.category?.message} required>
              <Select options={ticketCategories.map((value) => ({ value, label: te(`TicketCategory.${value}`) }))} {...register('category')} />
            </FormField>
            <FormField label={t('fields.priority')} error={errors.priority?.message} required hint={ticket ? t('form.priorityEditHint') : t('form.priorityHint')}>
              <Select disabled={Boolean(ticket)} options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} {...register('priority')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.context')} description={t('form.contextHint')}>
            <FormField label={t('fields.department')} error={errors.departmentId?.message}>
              <Controller control={control} name="departmentId" render={({ field }) => <DepartmentSelect value={field.value} onChange={field.onChange} selectedLabel={ticket?.departmentName} />} />
            </FormField>
            <FormField label={t('fields.relatedEmployee')} error={errors.relatedEmployeeId?.message}>
              <Controller control={control} name="relatedEmployeeId" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} selectedLabel={ticket?.relatedEmployeeName} />} />
            </FormField>
            <FormField label={t('fields.relatedAsset')} error={errors.relatedAssetId?.message} className="sm:col-span-2">
              <Controller control={control} name="relatedAssetId" render={({ field }) => <AssetSelect value={field.value} onChange={field.onChange} selectedLabel={ticket?.relatedAssetName} />} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={() => navigate(ticket ? `/support/${ticket.id}` : '/support')} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {ticket ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}

const TicketFormPage = () => {
  const { t } = useTranslation('support')
  const { id } = useParams()
  const { data: ticket, isLoading, error, refetch } = useTicket(id)
  const title = id ? t('editTitle') : t('createTitle')
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/support' }, ...(ticket ? [{ label: ticket.ticketNumber, to: `/support/${ticket.id}` }] : []), { label: title }]} />
      {!id ? <TicketFormView /> : isLoading ? <CardSkeleton rows={8} /> : error || !ticket ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TicketFormView ticket={ticket} />}
    </div>
  )
}

export default TicketFormPage
