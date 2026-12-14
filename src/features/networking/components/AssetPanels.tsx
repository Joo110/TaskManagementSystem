import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { CalendarClock, CheckCircle2, Copy, Eye, KeyRound, Play, Plus, ShieldAlert, Trash2, Wrench, XCircle } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { FormField } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { Timeline } from '@/shared/components/Timeline'
import { EmployeeSelect } from '@/shared/components/EntitySelects'
import { maintenanceTypes } from '@/shared/constants/enums'
import { maintenanceSchema, type MaintenanceForm } from '@/features/networking/schemas/assetSchemas'
import { useAssetActions, useAssetHistory, useAssetMaintenance } from '@/features/networking/hooks/useAssets'
import type { AssetDetails, MaintenanceRecord } from '@/features/networking/types'
import { toast } from '@/shared/services/toast'
import { formatCurrency, formatDateTime, formatRelative, fromLocalInputValue, toLocalInputValue } from '@/shared/utils/format'
import { numberOrNull } from '@/shared/utils/objects'

export const MaintenancePanel = ({ asset, canManage }: { asset: AssetDetails; canManage: boolean }) => {
  const { t } = useTranslation('assets')
  const { t: te } = useTranslation('enums')
  const { data, isLoading, error, refetch } = useAssetMaintenance(asset.id)
  const actions = useAssetActions(asset.id)
  const [scheduling, setScheduling] = useState(false)
  const [completing, setCompleting] = useState<MaintenanceRecord | null>(null)
  const [resolution, setResolution] = useState('')
  const [cost, setCost] = useState('')
  const [cancelling, setCancelling] = useState<MaintenanceRecord | null>(null)
  const schema = useMemo(() => maintenanceSchema(t), [t])
  const { register, handleSubmit, control, reset, formState } = useForm<MaintenanceForm>({ resolver: zodResolver(schema) })
  useEffect(() => {
    if (scheduling) reset({ type: 'Maintenance', description: '', scheduledAt: toLocalInputValue(new Date().toISOString()), performedById: null, vendor: '' })
  }, [scheduling, reset])
  const sorted = [...(data ?? [])].sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))
  const upcoming = sorted.filter((item) => item.status === 'Scheduled' || item.status === 'InProgress')
  const past = sorted.filter((item) => item.status === 'Completed' || item.status === 'Cancelled')
  const renderRecord = (record: MaintenanceRecord) => (
    <li key={record.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-muted">
        <Wrench className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{te(`MaintenanceType.${record.type}`)}</span>
          <StatusBadge type="MaintenanceStatus" value={record.status} />
        </div>
        <p className="mt-1 text-sm text-muted">{record.description}</p>
        <p className="mt-1 text-2xs text-subtle">
          {t('maintenance.scheduledFor', { time: formatDateTime(record.scheduledAt) })}
          {record.performedByName && ` · ${record.performedByName}`}
          {record.vendor && ` · ${record.vendor}`}
          {record.cost !== null && ` · ${formatCurrency(record.cost)}`}
        </p>
        {record.resolution && <p className="mt-2 rounded-lg bg-success-soft p-2.5 text-sm">{record.resolution}</p>}
      </div>
      {canManage && (record.status === 'Scheduled' || record.status === 'InProgress') && (
        <div className="flex gap-1">
          {record.status === 'Scheduled' && (
            <Button size="sm" variant="soft" icon={<Play className="size-4" />} onClick={() => actions.start.mutate(record.id)} loading={actions.start.isPending && actions.start.variables === record.id}>
              {t('maintenance.start')}
            </Button>
          )}
          <Button size="sm" variant="success" icon={<CheckCircle2 className="size-4" />} onClick={() => setCompleting(record)}>
            {t('maintenance.complete')}
          </Button>
          <Button size="icon-sm" variant="ghost" onClick={() => setCancelling(record)} aria-label={t('maintenance.cancel')} title={t('maintenance.cancel')} className="hover:text-danger">
            <XCircle className="size-4" />
          </Button>
        </div>
      )}
    </li>
  )
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={t('maintenance.schedule')} icon={<CalendarClock className="size-4" />} actions={canManage && <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setScheduling(true)}>{t('maintenance.add')}</Button>} />
        {isLoading ? <CardBody><SkeletonLines lines={3} /></CardBody> : error ? <ErrorState error={error} onRetry={() => void refetch()} compact /> : upcoming.length === 0 ? <EmptyState compact title={t('maintenance.noUpcoming')} /> : <ul className="divide-y divide-border">{upcoming.map(renderRecord)}</ul>}
      </Card>
      <Card>
        <CardHeader title={t('maintenance.history')} />
        {isLoading ? <CardBody><SkeletonLines lines={3} /></CardBody> : past.length === 0 ? <EmptyState compact title={t('maintenance.noHistory')} /> : <ul className="divide-y divide-border">{past.map(renderRecord)}</ul>}
      </Card>
      <Dialog
        open={scheduling}
        onClose={() => setScheduling(false)}
        title={t('maintenance.add')}
        footer={
          <>
            <Button variant="outline" onClick={() => setScheduling(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button type="submit" form="maintenance-form" loading={actions.schedule.isPending}>
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <form
          id="maintenance-form"
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit((values) =>
            actions.schedule.mutate({ type: values.type, description: values.description, scheduledAt: fromLocalInputValue(values.scheduledAt) ?? new Date().toISOString(), performedById: values.performedById, vendor: values.vendor || null }, { onSuccess: () => setScheduling(false) }),
          )}
        >
          <FormField label={t('maintenance.type')} error={formState.errors.type?.message} required>
            <Select options={maintenanceTypes.map((value) => ({ value, label: te(`MaintenanceType.${value}`) }))} {...register('type')} />
          </FormField>
          <FormField label={t('maintenance.when')} error={formState.errors.scheduledAt?.message} required>
            <Input type="datetime-local" {...register('scheduledAt')} />
          </FormField>
          <FormField label={t('maintenance.description')} error={formState.errors.description?.message} required className="sm:col-span-2">
            <Textarea rows={3} {...register('description')} />
          </FormField>
          <FormField label={t('maintenance.performedBy')} error={formState.errors.performedById?.message}>
            <Controller control={control} name="performedById" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} />} />
          </FormField>
          <FormField label={t('maintenance.vendor')} error={formState.errors.vendor?.message}>
            <Input {...register('vendor')} />
          </FormField>
        </form>
      </Dialog>
      <Dialog
        open={completing !== null}
        onClose={() => setCompleting(null)}
        title={t('maintenance.complete')}
        footer={
          <>
            <Button variant="outline" onClick={() => setCompleting(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant="success"
              disabled={!resolution.trim() || (cost !== '' && (Number(cost) < 0 || Number.isNaN(Number(cost))))}
              loading={actions.complete.isPending}
              onClick={() =>
                completing &&
                actions.complete.mutate(
                  { maintenanceId: completing.id, resolution: resolution.trim(), cost: numberOrNull(cost) },
                  {
                    onSuccess: () => {
                      setCompleting(null)
                      setResolution('')
                      setCost('')
                    },
                  },
                )
              }
            >
              {t('maintenance.complete')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label={t('maintenance.resolution')} required>
            <Textarea data-autofocus rows={4} value={resolution} onChange={(event) => setResolution(event.target.value)} maxLength={4000} />
          </FormField>
          <FormField label={t('maintenance.cost')}>
            <Input type="number" min={0} step="0.01" dir="ltr" value={cost} onChange={(event) => setCost(event.target.value)} />
          </FormField>
        </div>
      </Dialog>
      <ConfirmDialog open={cancelling !== null} onClose={() => setCancelling(null)} onConfirm={() => cancelling && actions.cancel.mutate(cancelling.id, { onSuccess: () => setCancelling(null) })} loading={actions.cancel.isPending} title={t('maintenance.cancel')} description={t('maintenance.cancelConfirm')} confirmLabel={t('maintenance.cancel')} />
    </div>
  )
}

export const AssetHistoryPanel = ({ assetId }: { assetId: string }) => {
  const { t } = useTranslation('assets')
  const { t: te } = useTranslation('enums')
  const { data, isLoading, error, refetch } = useAssetHistory(assetId)
  return (
    <Card>
      <CardBody>
        {isLoading ? (
          <SkeletonLines lines={5} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.length === 0 ? (
          <EmptyState compact title={t('noHistory')} />
        ) : (
          <Timeline items={data.map((item) => ({ id: item.id, title: te(`AssetHistoryAction.${item.action}`), time: <span title={formatDateTime(item.occurredAt)}>{formatRelative(item.occurredAt)}</span>, description: item.details ?? undefined, icon: <Wrench className="size-3.5" />, tone: item.action === 'CredentialsUpdated' ? 'warning' : 'neutral' }))} />
        )}
      </CardBody>
    </Card>
  )
}

export const CredentialsPanel = ({ asset }: { asset: AssetDetails }) => {
  const { t } = useTranslation('assets')
  const actions = useAssetActions(asset.id)
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [confirmReveal, setConfirmReveal] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [revealed, setRevealed] = useState<string | null>(null)
  useEffect(() => {
    if (!revealed) return
    const handle = window.setTimeout(() => setRevealed(null), 30_000)
    return () => window.clearTimeout(handle)
  }, [revealed])
  useEffect(() => () => setRevealed(null), [])
  return (
    <Card>
      <CardHeader title={t('credentials.title')} description={t('credentials.hint')} icon={<KeyRound className="size-4" />} />
      <CardBody className="space-y-4">
        <div className="flex gap-2.5 rounded-xl border border-warning/25 bg-warning-soft p-3.5 text-sm">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>{t('credentials.audit')}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {asset.hasStoredCredentials ? <Badge tone="success">{t('credentials.stored')}</Badge> : <Badge>{t('credentials.none')}</Badge>}
        </div>
        {revealed !== null && (
          <div className="rounded-xl border border-border bg-surface-2 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-2xs font-semibold text-muted">{t('credentials.revealed')}</span>
              <Button size="icon-sm" variant="ghost" aria-label={t('credentials.copy')} onClick={() => void navigator.clipboard.writeText(revealed).then(() => toast.success(t('credentials.copied')), () => toast.error(t('credentials.copyFailed')))}>
                <Copy className="size-4" />
              </Button>
            </div>
            <pre className="text-sm break-all whitespace-pre-wrap" dir="ltr">{revealed}</pre>
            <p className="mt-2 text-2xs text-subtle">{t('credentials.autoHide')}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {asset.hasStoredCredentials && revealed === null && (
            <Button variant="outline" icon={<Eye className="size-4" />} onClick={() => setConfirmReveal(true)}>
              {t('credentials.reveal')}
            </Button>
          )}
          <Button variant="outline" icon={<KeyRound className="size-4" />} onClick={() => setEditing(true)}>
            {asset.hasStoredCredentials ? t('credentials.replace') : t('credentials.set')}
          </Button>
          {asset.hasStoredCredentials && (
            <Button variant="ghost" icon={<Trash2 className="size-4" />} onClick={() => setConfirmClear(true)} className="text-danger hover:bg-danger-soft">
              {t('credentials.clear')}
            </Button>
          )}
        </div>
      </CardBody>
      <Dialog
        open={editing}
        onClose={() => {
          setEditing(false)
          setValue('')
        }}
        title={asset.hasStoredCredentials ? t('credentials.replace') : t('credentials.set')}
        description={t('credentials.encrypted')}
        footer={
          <>
            <Button variant="outline" onClick={() => { setEditing(false); setValue('') }}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={!value.trim()} loading={actions.setCredentials.isPending} onClick={() => actions.setCredentials.mutate(value, { onSuccess: () => { setEditing(false); setValue('') } })}>
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <Textarea data-autofocus rows={4} value={value} onChange={(event) => setValue(event.target.value)} maxLength={4000} dir="ltr" autoComplete="off" spellCheck={false} placeholder={t('credentials.placeholder')} aria-label={t('credentials.title')} />
      </Dialog>
      <ConfirmDialog
        open={confirmReveal}
        onClose={() => setConfirmReveal(false)}
        tone="primary"
        title={t('credentials.reveal')}
        description={t('credentials.revealConfirm')}
        loading={actions.reveal.isPending}
        onConfirm={() =>
          actions.reveal.mutate(undefined, {
            onSuccess: (result) => {
              setRevealed(result.credentials)
              setConfirmReveal(false)
              actions.reveal.reset()
            },
          })
        }
      />
      <ConfirmDialog open={confirmClear} onClose={() => setConfirmClear(false)} title={t('credentials.clear')} description={t('credentials.clearConfirm')} loading={actions.setCredentials.isPending} onConfirm={() => actions.setCredentials.mutate(null, { onSuccess: () => { setConfirmClear(false); setRevealed(null) } })} confirmLabel={t('credentials.clear')} />
    </Card>
  )
}
