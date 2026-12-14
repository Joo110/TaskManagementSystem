import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { KeyRound, ShieldAlert } from 'lucide-react'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Checkbox, Input, Select, Textarea } from '@/shared/components/Inputs'
import { ProjectSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { gitProviders } from '@/shared/constants/enums'
import { createRepositorySchema, updateRepositorySchema, type CreateRepositoryForm, type UpdateRepositoryForm } from '@/features/repositories/schemas/repositorySchemas'
import { useCreateRepository, useRepositoryActions } from '@/features/repositories/hooks/useRepositories'
import type { Repository } from '@/features/repositories/types'

const SecretNotice = () => {
  const { t } = useTranslation('repositories')
  return (
    <div className="flex gap-2.5 rounded-xl border border-info/25 bg-info-soft p-3 text-2xs text-info sm:col-span-2">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      {t('secretsNotice')}
    </div>
  )
}

export const LinkRepositoryDialog = ({ open, onClose, defaultProjectId, onCreated }: { open: boolean; onClose: () => void; defaultProjectId?: string | null; onCreated?: (repository: Repository) => void }) => {
  const { t } = useTranslation('repositories')
  const schema = useMemo(() => createRepositorySchema(t), [t])
  const create = useCreateRepository()
  const { register, handleSubmit, control, formState, reset, setError } = useForm<CreateRepositoryForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['name', 'provider', 'url', 'projectId', 'defaultBranch', 'description', 'accessToken', 'webhookSecret'])
  useEffect(() => {
    if (open) reset({ name: '', provider: 'GitHub', url: '', projectId: defaultProjectId ?? null, defaultBranch: '', description: '', accessToken: '', webhookSecret: '' })
  }, [open, defaultProjectId, reset])
  const errors = formState.errors
  const submit = handleSubmit((values) =>
    create.mutate(
      {
        name: values.name,
        provider: values.provider,
        url: values.url,
        projectId: values.projectId ?? '',
        defaultBranch: values.defaultBranch || null,
        description: values.description || null,
        accessToken: values.accessToken || null,
        webhookSecret: values.webhookSecret || null,
      },
      {
        onSuccess: (repository) => {
          onCreated?.(repository)
          onClose()
        },
        onError: applyServerErrors,
      },
    ),
  )
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={t('link')}
      description={t('linkHint')}
      dismissible={!create.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={create.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="link-repository" loading={create.isPending}>
            {t('link')}
          </Button>
        </>
      }
    >
      <form id="link-repository" onSubmit={(event) => void submit(event)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label={t('fields.name')} error={errors.name?.message} required>
          <Input data-autofocus {...register('name')} />
        </FormField>
        <FormField label={t('fields.provider')} error={errors.provider?.message} required>
          <Select options={gitProviders.map((value) => ({ value, label: value }))} {...register('provider')} />
        </FormField>
        <FormField label={t('fields.url')} error={errors.url?.message} required className="sm:col-span-2" hint={t('urlHint')}>
          <Input dir="ltr" type="url" placeholder="https://github.com/org/repository" {...register('url')} />
        </FormField>
        <FormField label={t('fields.project')} error={errors.projectId?.message} required>
          <Controller control={control} name="projectId" render={({ field }) => <ProjectSelect value={field.value} onChange={field.onChange} clearable={false} />} />
        </FormField>
        <FormField label={t('fields.defaultBranch')} error={errors.defaultBranch?.message} hint={t('branchHint')}>
          <Input dir="ltr" placeholder="main" {...register('defaultBranch')} />
        </FormField>
        <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2">
          <Textarea rows={2} {...register('description')} />
        </FormField>
        <SecretNotice />
        <FormField label={t('fields.accessToken')} error={errors.accessToken?.message} hint={t('tokenHint')}>
          <Input type="password" dir="ltr" autoComplete="off" startIcon={<KeyRound className="size-4" />} {...register('accessToken')} />
        </FormField>
        <FormField label={t('fields.webhookSecret')} error={errors.webhookSecret?.message} hint={t('secretHint')}>
          <Input type="password" dir="ltr" autoComplete="off" startIcon={<KeyRound className="size-4" />} {...register('webhookSecret')} />
        </FormField>
      </form>
    </Dialog>
  )
}

export const EditRepositoryDialog = ({ repository, open, onClose }: { repository: Repository; open: boolean; onClose: () => void }) => {
  const { t } = useTranslation('repositories')
  const schema = useMemo(() => updateRepositorySchema(t), [t])
  const { update } = useRepositoryActions(repository.id)
  const { register, handleSubmit, control, formState, reset, setError } = useForm<UpdateRepositoryForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['name', 'projectId', 'defaultBranch', 'description', 'accessToken', 'webhookSecret'])
  useEffect(() => {
    if (open) reset({ name: repository.name, projectId: repository.projectId, defaultBranch: repository.defaultBranch, description: repository.description ?? '', accessToken: '', removeAccessToken: false, webhookSecret: '' })
  }, [open, repository, reset])
  const errors = formState.errors
  const submit = handleSubmit((values) =>
    update.mutate(
      {
        name: values.name,
        projectId: values.projectId ?? repository.projectId,
        defaultBranch: values.defaultBranch,
        description: values.description || null,
        accessToken: values.accessToken || null,
        removeAccessToken: values.removeAccessToken,
        webhookSecret: values.webhookSecret || null,
      },
      { onSuccess: onClose, onError: applyServerErrors },
    ),
  )
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={t('editTitle')}
      dismissible={!update.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={update.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="edit-repository" loading={update.isPending}>
            {t('common:actions.saveChanges')}
          </Button>
        </>
      }
    >
      <form id="edit-repository" onSubmit={(event) => void submit(event)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormField label={t('fields.name')} error={errors.name?.message} required>
          <Input {...register('name')} />
        </FormField>
        <FormField label={t('fields.defaultBranch')} error={errors.defaultBranch?.message} required>
          <Input dir="ltr" {...register('defaultBranch')} />
        </FormField>
        <FormField label={t('fields.project')} error={errors.projectId?.message} required className="sm:col-span-2">
          <Controller control={control} name="projectId" render={({ field }) => <ProjectSelect value={field.value} onChange={field.onChange} selectedLabel={repository.projectName} clearable={false} />} />
        </FormField>
        <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2">
          <Textarea rows={2} {...register('description')} />
        </FormField>
        <SecretNotice />
        <FormField label={t('fields.accessToken')} error={errors.accessToken?.message} hint={repository.hasAccessToken ? t('tokenStored') : t('tokenHint')}>
          <Input type="password" dir="ltr" autoComplete="off" placeholder={repository.hasAccessToken ? '••••••••' : ''} startIcon={<KeyRound className="size-4" />} {...register('accessToken')} />
        </FormField>
        <FormField label={t('fields.webhookSecret')} error={errors.webhookSecret?.message} hint={repository.hasWebhookSecret ? t('secretStored') : t('secretHint')}>
          <Input type="password" dir="ltr" autoComplete="off" placeholder={repository.hasWebhookSecret ? '••••••••' : ''} startIcon={<KeyRound className="size-4" />} {...register('webhookSecret')} />
        </FormField>
        {repository.hasAccessToken && (
          <div className="sm:col-span-2">
            <Checkbox id="remove-token" label={t('removeToken')} description={t('removeTokenHint')} {...register('removeAccessToken')} />
          </div>
        )}
      </form>
    </Dialog>
  )
}
