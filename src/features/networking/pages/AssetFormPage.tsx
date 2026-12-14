import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { assetTypes } from '@/shared/constants/enums'
import { assetSchema, type AssetForm } from '@/features/networking/schemas/assetSchemas'
import { useAsset, useSaveAsset } from '@/features/networking/hooks/useAssets'
import type { AssetDetails } from '@/features/networking/types'
import { numberOrNull } from '@/shared/utils/objects'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'

const AssetFormView = ({ asset }: { asset?: AssetDetails }) => {
  const { t } = useTranslation('assets')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const save = useSaveAsset(asset?.id)
  const schema = useMemo(() => assetSchema(t), [t])
  const { register, handleSubmit, formState, setError } = useForm<AssetForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: asset?.name ?? '',
      type: asset?.type ?? 'Computer',
      serialNumber: asset?.serialNumber ?? '',
      manufacturer: asset?.manufacturer ?? '',
      model: asset?.model ?? '',
      ipAddress: asset?.ipAddress ?? '',
      macAddress: asset?.macAddress ?? '',
      location: asset?.location ?? '',
      purchaseDate: asset?.purchaseDate ?? '',
      warrantyExpiresOn: asset?.warrantyExpiresOn ?? '',
      purchaseCost: asset?.purchaseCost != null ? String(asset.purchaseCost) : '',
      notes: asset?.notes ?? '',
    },
  })
  const applyServerErrors = useServerErrors(setError, ['name', 'type', 'serialNumber', 'manufacturer', 'model', 'ipAddress', 'macAddress', 'location', 'purchaseDate', 'warrantyExpiresOn', 'purchaseCost', 'notes'])
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({
        name: values.name,
        type: values.type,
        serialNumber: values.serialNumber || null,
        manufacturer: values.manufacturer || null,
        model: values.model || null,
        ipAddress: values.ipAddress || null,
        macAddress: values.macAddress ? values.macAddress.toUpperCase() : null,
        location: values.location || null,
        purchaseDate: values.purchaseDate || null,
        warrantyExpiresOn: values.warrantyExpiresOn || null,
        purchaseCost: numberOrNull(values.purchaseCost),
        notes: values.notes || null,
        concurrencyStamp: asset?.concurrencyStamp ?? null,
      })
      navigate(`/assets/${saved.id}`)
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
          <FormSection title={t('form.identity')} description={t('form.identityHint')}>
            <FormField label={t('fields.name')} error={errors.name?.message} required>
              <Input {...register('name')} />
            </FormField>
            <FormField label={t('fields.type')} error={errors.type?.message} required>
              <Select options={assetTypes.map((value) => ({ value, label: te(`AssetType.${value}`) }))} {...register('type')} />
            </FormField>
            <FormField label={t('fields.manufacturer')} error={errors.manufacturer?.message}>
              <Input {...register('manufacturer')} />
            </FormField>
            <FormField label={t('fields.model')} error={errors.model?.message}>
              <Input {...register('model')} />
            </FormField>
            <FormField label={t('fields.serialNumber')} error={errors.serialNumber?.message} hint={t('form.serialHint')}>
              <Input dir="ltr" {...register('serialNumber')} />
            </FormField>
            <FormField label={t('fields.location')} error={errors.location?.message}>
              <Input placeholder={t('form.locationPlaceholder')} {...register('location')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.network')} description={t('form.networkHint')}>
            <FormField label={t('fields.ipAddress')} error={errors.ipAddress?.message}>
              <Input dir="ltr" placeholder="192.168.1.10" {...register('ipAddress')} />
            </FormField>
            <FormField label={t('fields.macAddress')} error={errors.macAddress?.message}>
              <Input dir="ltr" placeholder="AA:BB:CC:DD:EE:FF" className="uppercase" {...register('macAddress')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.purchase')} description={t('form.purchaseHint')}>
            <FormField label={t('fields.purchaseDate')} error={errors.purchaseDate?.message}>
              <Input type="date" {...register('purchaseDate')} />
            </FormField>
            <FormField label={t('fields.warrantyExpiresOn')} error={errors.warrantyExpiresOn?.message}>
              <Input type="date" {...register('warrantyExpiresOn')} />
            </FormField>
            <FormField label={t('fields.purchaseCost')} error={errors.purchaseCost?.message}>
              <Input type="number" min={0} step="0.01" dir="ltr" {...register('purchaseCost')} />
            </FormField>
            <FormField label={t('fields.notes')} error={errors.notes?.message} className="sm:col-span-2">
              <Textarea rows={3} {...register('notes')} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={() => navigate(asset ? `/assets/${asset.id}` : '/assets')} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {asset ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}

const AssetFormPage = () => {
  const { t } = useTranslation('assets')
  const { id } = useParams()
  const { data: asset, isLoading, error, refetch } = useAsset(id)
  const title = id ? t('editTitle') : t('createTitle')
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/assets' }, ...(asset ? [{ label: asset.name, to: `/assets/${asset.id}` }] : []), { label: title }]} />
      {!id ? <AssetFormView /> : isLoading ? <CardSkeleton rows={8} /> : error || !asset ? <ErrorState error={error} onRetry={() => void refetch()} /> : <AssetFormView asset={asset} />}
    </div>
  )
}

export default AssetFormPage
