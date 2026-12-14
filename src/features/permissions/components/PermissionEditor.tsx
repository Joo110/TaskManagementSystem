import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/shared/components/Inputs'
import { Card } from '@/shared/components/Card'
import { usePermissionText } from '@/features/permissions/components/PermissionLabel'
import type { PermissionGroup } from '@/features/roles/types'

export const PermissionEditor = ({ catalog, value, onChange, disabled }: { catalog: PermissionGroup[]; value: Set<string>; onChange: (next: Set<string>) => void; disabled?: boolean }) => {
  const { t } = useTranslation('roles')
  const text = usePermissionText()
  const toggle = (permission: string) => {
    const next = new Set(value)
    if (next.has(permission)) next.delete(permission)
    else next.add(permission)
    onChange(next)
  }
  const toggleGroup = (group: PermissionGroup, checked: boolean) => {
    const next = new Set(value)
    group.permissions.forEach((permission) => (checked ? next.add(permission) : next.delete(permission)))
    onChange(next)
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {catalog.map((group) => {
        const selected = group.permissions.filter((permission) => value.has(permission)).length
        const all = selected === group.permissions.length
        return (
          <Card key={group.module} className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-2 px-4 py-3">
              <div>
                <p className="text-sm font-semibold">{text.module(group.module)}</p>
                <p className="num text-2xs text-muted">{t('selectedOf', { selected, total: group.permissions.length })}</p>
              </div>
              <Checkbox
                id={`group-${group.module}`}
                checked={all}
                ref={(element) => {
                  if (element) element.indeterminate = selected > 0 && !all
                }}
                onChange={(event) => toggleGroup(group, event.target.checked)}
                disabled={disabled}
                aria-label={t('selectAllIn', { module: text.module(group.module) })}
              />
            </div>
            <ul className="space-y-3 p-4">
              {group.permissions.map((permission) => (
                <li key={permission}>
                  <Checkbox id={`perm-${permission}`} checked={value.has(permission)} onChange={() => toggle(permission)} disabled={disabled} label={text.action(permission)} description={text.description(permission) || undefined} />
                </li>
              ))}
            </ul>
          </Card>
        )
      })}
    </div>
  )
}
