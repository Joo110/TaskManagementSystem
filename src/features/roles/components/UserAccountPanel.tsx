import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Badge } from '@/shared/components/Badge'
import { Checkbox, Switch } from '@/shared/components/Inputs'
import { Dialog } from '@/shared/components/Overlay'
import { DescriptionList, EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { roleKeys, usePermissionCatalog, useRoleList, useUserAccount, useUserPermissions } from '@/features/roles/hooks/useRoles'
import { usersService } from '@/features/roles/services/usersService'
import { usePermissionText } from '@/features/permissions/components/PermissionLabel'
import { formatDateTime } from '@/shared/utils/format'
import { isApiError } from '@/shared/services/apiError'

const RolePicker = ({ value, onChange }: { value: string[]; onChange: (roles: string[]) => void }) => {
  const { t } = useTranslation('roles')
  const { data: roles, isLoading, error } = useRoleList()
  if (isLoading) return <SkeletonLines lines={4} />
  if (error) return <ErrorState error={error} compact />
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {(roles ?? []).map((role) => (
        <li key={role.id} className="rounded-lg border border-border p-3">
          <Checkbox
            id={`role-${role.id}`}
            checked={value.includes(role.name)}
            onChange={(event) => onChange(event.target.checked ? [...value, role.name] : value.filter((name) => name !== role.name))}
            label={role.name}
            description={role.description ?? (role.isSystemRole ? t('systemRole') : undefined)}
          />
        </li>
      ))}
    </ul>
  )
}

const EffectivePermissions = ({ userId }: { userId: string }) => {
  const { t } = useTranslation('roles')
  const { can } = usePermissions()
  const { data, isLoading } = useUserPermissions(userId, can(Permissions.Roles.View))
  const { data: catalog } = usePermissionCatalog()
  const text = usePermissionText()
  if (!can(Permissions.Roles.View)) return null
  if (isLoading || !catalog) return <SkeletonLines lines={3} />
  const granted = new Set(data ?? [])
  return (
    <div className="mt-6">
      <h3 className="mb-3 text-sm font-semibold">{t('effectivePermissions')}</h3>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {catalog
          .filter((group) => group.permissions.some((permission) => granted.has(permission)))
          .map((group) => (
            <div key={group.module} className="rounded-lg border border-border p-3">
              <p className="mb-2 text-2xs font-semibold text-muted">{text.module(group.module)}</p>
              <div className="flex flex-wrap gap-1.5">
                {group.permissions
                  .filter((permission) => granted.has(permission))
                  .map((permission) => (
                    <Badge key={permission} tone="primary">
                      {text.action(permission)}
                    </Badge>
                  ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

export const UserAccountPanel = ({ employeeId, hasUserAccount, employeeActive }: { employeeId: string; hasUserAccount: boolean; employeeActive: boolean }) => {
  const { t } = useTranslation('roles')
  const queryClient = useQueryClient()
  const { can } = usePermissions()
  const canManageUsers = can(Permissions.Users.Manage)
  const canAssign = can(Permissions.Roles.AssignToUsers)
  const { data: account, isLoading, error, refetch } = useUserAccount(employeeId, canManageUsers && hasUserAccount)
  const [dialog, setDialog] = useState<'create' | 'roles' | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [sendInvitation, setSendInvitation] = useState(true)
  const invalidate = () => Promise.all([queryClient.invalidateQueries({ queryKey: roleKeys.account(employeeId) }), queryClient.invalidateQueries({ queryKey: ['employees'] }), queryClient.invalidateQueries({ queryKey: ['user-permissions'] })])

  useEffect(() => {
    if (dialog === 'roles' && account) setSelectedRoles(account.roles)
    if (dialog === 'create') setSelectedRoles(['Employee'])
  }, [dialog, account])

  const createAccount = useMutation({ mutationFn: () => usersService.create(employeeId, selectedRoles, sendInvitation), meta: { successMessage: t('accountCreated') }, onSuccess: () => invalidate().then(() => setDialog(null)) })
  const assignRoles = useMutation({ mutationFn: (userId: string) => usersService.assignRoles(userId, selectedRoles), meta: { successMessage: t('rolesUpdated') }, onSuccess: () => invalidate().then(() => setDialog(null)) })
  const setStatus = useMutation({ mutationFn: (active: boolean) => usersService.setStatus(employeeId, active), meta: { successMessage: t('accountStatusChanged') }, onSuccess: () => invalidate() })

  const locked = useMemo(() => (account?.lockoutEnd ? Date.parse(account.lockoutEnd) > Date.now() : false), [account])

  if (!canManageUsers) {
    return <EmptyState compact icon={<KeyRound className="size-5" />} title={hasUserAccount ? t('hasAccount') : t('noAccount')} description={t('manageUsersRequired')} />
  }

  if (!hasUserAccount) {
    return (
      <>
        <EmptyState
          compact
          icon={<UserPlus className="size-5" />}
          title={t('noAccount')}
          description={employeeActive ? t('noAccountHint') : t('inactiveEmployeeHint')}
          action={
            employeeActive && (
              <Button onClick={() => setDialog('create')} icon={<UserPlus className="size-4" />}>
                {t('createAccount')}
              </Button>
            )
          }
        />
        <Dialog
          open={dialog === 'create'}
          onClose={() => setDialog(null)}
          title={t('createAccount')}
          description={t('createAccountHint')}
          size="lg"
          footer={
            <>
              <Button variant="outline" onClick={() => setDialog(null)}>
                {t('common:actions.cancel')}
              </Button>
              <Button onClick={() => createAccount.mutate()} loading={createAccount.isPending} disabled={selectedRoles.length === 0}>
                {t('createAccount')}
              </Button>
            </>
          }
        >
          <RolePicker value={selectedRoles} onChange={setSelectedRoles} />
          <div className="mt-5 rounded-lg bg-surface-2 p-3">
            <Checkbox id="send-invitation" checked={sendInvitation} onChange={(event) => setSendInvitation(event.target.checked)} label={t('sendInvitation')} description={t('sendInvitationHint')} />
          </div>
        </Dialog>
      </>
    )
  }

  if (isLoading) return <SkeletonLines lines={5} />
  if (error) return isApiError(error) && error.kind === 'notFound' ? <EmptyState compact title={t('noAccount')} /> : <ErrorState error={error} onRetry={() => void refetch()} compact />
  if (!account) return null

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <DescriptionList
          items={[
            { label: t('fields.email'), value: <span dir="ltr">{account.email}</span> },
            { label: t('fields.status'), value: account.isActive ? <Badge tone="success" dot>{t('signInEnabled')}</Badge> : <Badge tone="danger" dot>{t('signInDisabled')}</Badge> },
            { label: t('fields.emailConfirmed'), value: account.emailConfirmed ? t('common:states.yes') : t('common:states.no') },
            { label: t('fields.lockout'), value: locked ? <Badge tone="warning">{t('lockedUntil', { time: formatDateTime(account.lockoutEnd) })}</Badge> : t('notLocked') },
            {
              label: t('fields.roles'),
              wide: true,
              value: (
                <div className="flex flex-wrap gap-1.5">
                  {account.roles.map((role) => (
                    <Badge key={role} tone="primary" icon={<ShieldCheck className="size-3" />}>
                      {role}
                    </Badge>
                  ))}
                </div>
              ),
            },
          ]}
        />
        <div className="flex shrink-0 flex-col gap-3 rounded-xl border border-border p-4 lg:w-72">
          <Switch id="account-active" checked={account.isActive} onChange={(checked) => setStatus.mutate(checked)} disabled={setStatus.isPending || !employeeActive} label={t('allowSignIn')} description={t('allowSignInHint')} />
          {canAssign && (
            <Button variant="outline" onClick={() => setDialog('roles')} icon={<ShieldCheck className="size-4" />}>
              {t('assignRoles')}
            </Button>
          )}
        </div>
      </div>
      <EffectivePermissions userId={account.userId} />
      <Dialog
        open={dialog === 'roles'}
        onClose={() => setDialog(null)}
        title={t('assignRoles')}
        description={t('assignRolesHint')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button onClick={() => assignRoles.mutate(account.userId)} loading={assignRoles.isPending} disabled={selectedRoles.length === 0}>
              {t('common:actions.saveChanges')}
            </Button>
          </>
        }
      >
        <RolePicker value={selectedRoles} onChange={setSelectedRoles} />
      </Dialog>
    </div>
  )
}
