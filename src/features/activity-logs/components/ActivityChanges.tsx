import { useTranslation } from 'react-i18next'

const parse = (value: string | null): Record<string, unknown> | null => {
  if (!value) return null
  try {
    const parsed: unknown = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const display = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export const ActivityChanges = ({ oldValues, newValues }: { oldValues: string | null; newValues: string | null }) => {
  const { t } = useTranslation('activity')
  const before = parse(oldValues)
  const after = parse(newValues)
  if (!before && !after) {
    if (!oldValues && !newValues) return <p className="text-sm text-muted">{t('noChanges')}</p>
    return (
      <pre className="relative scrollbar-thin overflow-x-auto rounded-lg bg-surface-2 p-3 text-2xs" dir="ltr">
        {[oldValues, newValues].filter(Boolean).join('\n→\n')}
      </pre>
    )
  }
  const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])]
  return (
    <div className="relative scrollbar-thin overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-2xs">
        <thead className="bg-surface-2 text-muted">
          <tr>
            <th className="px-3 py-2 text-start font-semibold">{t('field')}</th>
            <th className="px-3 py-2 text-start font-semibold">{t('before')}</th>
            <th className="px-3 py-2 text-start font-semibold">{t('after')}</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((key) => (
            <tr key={key} className="border-t border-border">
              <td className="px-3 py-2 font-medium" dir="ltr">
                {key}
              </td>
              <td className="max-w-64 px-3 py-2 break-words text-danger" dir="auto">
                {display(before?.[key])}
              </td>
              <td className="max-w-64 px-3 py-2 break-words text-success" dir="auto">
                {display(after?.[key])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
