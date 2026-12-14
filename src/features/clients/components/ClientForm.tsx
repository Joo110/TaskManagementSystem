import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { clientStatuses } from '@/shared/constants/enums'
import { clientSchema, type ClientForm as ClientFormValues } from '@/features/clients/schemas/clientSchemas'
import type { ClientDetails, SaveClientRequest } from '@/features/clients/types'

const fields = ['companyName', 'contactPerson', 'email', 'phone', 'address', 'website', 'industry', 'status', 'notes'] as const

export const ClientForm = ({ client, submitting, onSubmit, onCancel }: { client?: ClientDetails; submitting: boolean; onSubmit: (request: SaveClientRequest) => Promise<unknown>; onCancel: () => void }) => {
  const { t } = useTranslation('clients')
  const { t: te } = useTranslation('enums')
  const schema = useMemo(() => clientSchema(t), [t])
  const { register, handleSubmit, formState, setError } = useForm<ClientFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: client?.companyName ?? '',
      contactPerson: client?.contactPerson ?? '',
      email: client?.email ?? '',
      phone: client?.phone ?? '',
      address: client?.address ?? '',
      website: client?.website ?? '',
      industry: client?.industry ?? '',
      status: client && client.status !== 'Archived' ? client.status : 'Active',
      notes: client?.notes ?? '',
    },
  })
  const applyServerErrors = useServerErrors(setError, fields)
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        companyName: values.companyName,
        contactPerson: values.contactPerson || null,
        email: values.email || null,
        phone: values.phone || null,
        address: values.address || null,
        website: values.website || null,
        industry: values.industry || null,
        status: values.status,
        notes: values.notes || null,
        concurrencyStamp: client?.concurrencyStamp ?? null,
      })
    } catch (error) {
      applyServerErrors(error)
      throw error
    }
  })
  return (
    <form onSubmit={(event) => void submit(event).catch(() => undefined)} noValidate>
      <Card>
        <CardBody className="p-5 sm:p-7">
          <FormSection title={t('form.company')} description={t('form.companyHint')}>
            <FormField label={t('fields.companyName')} error={errors.companyName?.message} required className="sm:col-span-2">
              <Input {...register('companyName')} />
            </FormField>
            <FormField label={t('fields.industry')} error={errors.industry?.message}>
              <Input placeholder={t('form.industryPlaceholder')} {...register('industry')} />
            </FormField>
            <FormField label={t('fields.status')} error={errors.status?.message} required>
              <Select options={clientStatuses.filter((value) => value !== 'Archived').map((value) => ({ value, label: te(`ClientStatus.${value}`) }))} {...register('status')} />
            </FormField>
            <FormField label={t('fields.website')} error={errors.website?.message} className="sm:col-span-2">
              <Input type="url" dir="ltr" placeholder="https://" {...register('website')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.contact')} description={t('form.contactHint')}>
            <FormField label={t('fields.contactPerson')} error={errors.contactPerson?.message}>
              <Input {...register('contactPerson')} />
            </FormField>
            <FormField label={t('fields.email')} error={errors.email?.message}>
              <Input type="email" dir="ltr" {...register('email')} />
            </FormField>
            <FormField label={t('fields.phone')} error={errors.phone?.message}>
              <Input type="tel" dir="ltr" {...register('phone')} />
            </FormField>
            <FormField label={t('fields.address')} error={errors.address?.message} className="sm:col-span-2">
              <Textarea rows={2} {...register('address')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.internal')} description={t('form.internalHint')}>
            <FormField label={t('fields.notes')} error={errors.notes?.message} className="sm:col-span-2">
              <Textarea rows={4} {...register('notes')} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={submitting}>
            {client ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
