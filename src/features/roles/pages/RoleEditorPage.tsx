import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Info, Lock } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { Badge } from '@/shared/components/Badge'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { PermissionEditor } from '@/features/permissions/components/PermissionEditor'
import { usePermissionCatalog, useRole, useSaveRole } from '@/features/roles/hooks/useRoles'
import { roleSchema, type RoleForm } from '@/features/roles/schemas/roleSchema'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { useServerErrors } from '@/shared/hooks/useServerErrors'

const SUPER_ADMIN = 'Super Admin'

const RoleEditorPage = () => {
  const { t } = useTranslation('roles')
  const { id } = useParams()
  const navigate = useNavigate()
  const canManage = useCan(Permissions.Roles.Manage)
  const { data: role, isLoading, error, refetch } = useRole(id)
  const catalog = usePermissionCatalog()
  const save = useSaveRole(id)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const schema = useMemo(() => roleSchema(t), [t])
  const { register, handleSubmit, formState, reset, setError } = useForm<RoleForm>({ resolver: zodResolver(schema), defaultValues: { name: '', description: '' } })
  const applyServerErrors = useServerErrors(setError, ['name', 'description'])

  useEffect(() => {
    if (role) {
      reset({ name: role.name, description: role.description ?? '' })
      setSelected(new Set(role.permissions))
    }
  }, [role, reset])

  const isSuperAdmin = role?.name === SUPER_ADMIN
  const readOnly = !canManage || isSuperAdmin
  const title = id ? (role?.name ?? t('editTitle')) : t('createTitle')

  const submit = handleSubmit((values) => {
    save.mutate(
      { name: role?.isSystemRole ? role.name : values.name, description: values.description || null, permissions: [...selected] },
      { onSuccess: (saved) => navigate(`/roles/${saved.id}`, { replace: true }), onError: (saveError) => applyServerErrors(saveError) },
    )
  })

  if (id && isLoading) return <CardSkeleton rows={8} />
  if (id && (error || !role)) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <PageHeader
        title={title}
        breadcrumbs={[{ label: t('title'), to: '/roles' }, { label: title }]}
        meta={role && (role.isSystemRole ? <Badge icon={<Lock className="size-3" />}>{t('systemRole')}</Badge> : <Badge tone="accent">{t('customRole')}</Badge>)}
        actions={
          !readOnly && (
            <>
              <Button variant="outline" onClick={() => navigate('/roles')}>
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" loading={save.isPending}>
                {id ? t('common:actions.saveChanges') : t('create')}
              </Button>
            </>
          )
        }
      />
      <div className="space-y-6">
        {(role?.isSystemRole || isSuperAdmin) && (
          <div className="flex gap-2.5 rounded-xl border border-info/25 bg-info-soft p-4 text-sm text-info">
            <Info className="mt-0.5 size-4 shrink-0" />
            <span>{isSuperAdmin ? t('superAdminNote') : t('systemLocked')}</span>
          </div>
        )}
        <Card>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <FormField label={t('fields.name')} error={formState.errors.name?.message} required>
              <Input disabled={readOnly || role?.isSystemRole} {...register('name')} />
            </FormField>
            <FormField label={t('fields.description')} error={formState.errors.description?.message}>
              <Textarea rows={2} disabled={readOnly} {...register('description')} />
            </FormField>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={t('permissionsSection')} description={t('permissionsHint')} actions={<Badge tone="primary">{t('permissionsCount', { count: selected.size })}</Badge>} />
          <CardBody>
            {catalog.isLoading ? <CardSkeleton rows={6} /> : catalog.error ? <ErrorState error={catalog.error} onRetry={() => void catalog.refetch()} compact /> : <PermissionEditor catalog={catalog.data ?? []} value={selected} onChange={setSelected} disabled={readOnly} />}
          </CardBody>
        </Card>
      </div>
    </form>
  )
}

export default RoleEditorPage
