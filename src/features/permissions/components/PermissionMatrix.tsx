import { Fragment } from 'react'
import { Link } from 'react-router'
import { Check, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePermissionText } from '@/features/permissions/components/PermissionLabel'
import type { PermissionGroup, Role } from '@/features/roles/types'

export const PermissionMatrix = ({ catalog, roles }: { catalog: PermissionGroup[]; roles: Role[] }) => {
  const { t } = useTranslation('roles')
  const text = usePermissionText()
  const roleSets = roles.map((role) => ({ role, set: new Set(role.permissions) }))
  return (
    <div className="scrollbar-thin overflow-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-surface-2">
          <tr>
            <th className="sticky start-0 z-20 min-w-56 border-b border-border bg-surface-2 px-4 py-3 text-start text-2xs font-semibold text-muted">{t('permission')}</th>
            {roles.map((role) => (
              <th key={role.id} className="border-b border-border px-3 py-3 text-center text-2xs font-semibold whitespace-nowrap">
                <Link to={`/roles/${role.id}`} className="text-foreground hover:text-primary">
                  {role.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {catalog.map((group) => (
            <Fragment key={group.module}>
              <tr>
                <td colSpan={roles.length + 1} className="sticky start-0 border-b border-border bg-surface px-4 pt-4 pb-2 text-2xs font-bold tracking-wide text-primary">
                  {text.module(group.module)}
                </td>
              </tr>
              {group.permissions.map((permission) => (
                <tr key={permission} className="border-b border-border last:border-0 hover:bg-surface-2">
                  <td className="sticky start-0 bg-surface px-4 py-2.5">
                    <span className="font-medium">{text.action(permission)}</span>
                    <span className="ms-2 font-mono text-[0.68rem] text-subtle" dir="ltr">
                      {permission}
                    </span>
                  </td>
                  {roleSets.map(({ role, set }) => (
                    <td key={role.id} className="px-3 py-2.5 text-center">
                      {set.has(permission) ? (
                        <Check className="mx-auto size-4 text-success" aria-label={t('granted')} />
                      ) : (
                        <Minus className="mx-auto size-4 text-border-strong" aria-label={t('notGranted')} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
