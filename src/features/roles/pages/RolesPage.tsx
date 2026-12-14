import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Lock, Plus, ShieldCheck, Trash2, Users } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink, Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { CardSkeleton, EmptyState, ErrorState } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { PermissionMatrix } from '@/features/permissions/components/PermissionMatrix'
import { useDeleteRole, usePermissionCatalog, useRoleList } from '@/features/roles/hooks/useRoles'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import type { Role } from '@/features/roles/types'

const RolesPage = () => {
  const { t } = useTranslation('roles')
  const canManage = useCan(Permissions.Roles.Manage)
  const { data: roles, isLoading, error, refetch } = useRoleList()
  const catalog = usePermissionCatalog()
  const remove = useDeleteRole()
  const [deleting, setDeleting] = useState<Role | null>(null)
  const tabs = [
    { key: 'roles', label: t('list'), count: roles?.length },
    { key: 'matrix', label: t('matrix') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'roles')

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        actions={
          canManage && (
            <ButtonLink to="/roles/new" icon={<Plus className="size-4" />}>
              {t('create')}
            </ButtonLink>
          )
        }
      />
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((key) => (
            <CardSkeleton key={key} rows={3} />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !roles || roles.length === 0 ? (
        <EmptyState title={t('empty')} />
      ) : tab === 'roles' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => (
            <Card key={role.id} className="flex flex-col transition-shadow hover:shadow-[var(--shadow-raised)]">
              <CardBody className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                    <ShieldCheck className="size-5" />
                  </span>
                  {role.isSystemRole ? (
                    <Badge icon={<Lock className="size-3" />}>{t('systemRole')}</Badge>
                  ) : (
                    <Badge tone="accent">{t('customRole')}</Badge>
                  )}
                </div>
                <Link to={`/roles/${role.id}`} className="mt-4 block text-base font-semibold hover:text-primary">
                  {role.name}
                </Link>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted">{role.description ?? '—'}</p>
                <div className="mt-4 flex gap-4 text-2xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" />
                    {t('users', { count: role.userCount })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="size-3.5" />
                    {t('permissionsCount', { count: role.permissions.length })}
                  </span>
                </div>
              </CardBody>
              <div className="flex items-center justify-between border-t border-border px-5 py-3">
                <Link to={`/roles/${role.id}`} className="text-sm font-medium text-primary hover:underline">
                  {canManage ? t('common:actions.manage') : t('common:actions.viewDetails')}
                </Link>
                {canManage && !role.isSystemRole && (
                  <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(role)} aria-label={t('common:actions.delete')} className="hover:text-danger" disabled={role.userCount > 0} title={role.userCount > 0 ? t('deleteConfirm', { name: role.name }) : undefined}>
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : catalog.isLoading ? (
        <CardSkeleton rows={10} />
      ) : catalog.error ? (
        <ErrorState error={catalog.error} onRetry={() => void catalog.refetch()} />
      ) : (
        <Card className="overflow-hidden">
          <PermissionMatrix catalog={catalog.data ?? []} roles={roles} />
        </Card>
      )}
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        loading={remove.isPending}
        title={t('deleteTitle')}
        description={t('deleteConfirm', { name: deleting?.name ?? '' })}
        confirmLabel={t('common:actions.delete')}
      />
    </div>
  )
}

export default RolesPage
