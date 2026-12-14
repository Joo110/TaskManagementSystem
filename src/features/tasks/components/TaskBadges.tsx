import { AlertTriangle, ArrowDown, ArrowUp, ChevronsUp, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Priority } from '@/shared/constants/enums'
import { formatDate, formatDateTime } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

const priorityStyle: Record<Priority, { icon: typeof Minus; className: string }> = {
  Low: { icon: ArrowDown, className: 'text-subtle' },
  Medium: { icon: Minus, className: 'text-info' },
  High: { icon: ArrowUp, className: 'text-warning' },
  Critical: { icon: ChevronsUp, className: 'text-danger' },
}

export const PriorityLabel = ({ priority, compact = false }: { priority: Priority; compact?: boolean }) => {
  const { t } = useTranslation('enums')
  const { icon: Icon, className } = priorityStyle[priority]
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm font-medium', className)} title={t(`Priority.${priority}`)}>
      <Icon className="size-4" aria-hidden />
      {compact ? <span className="sr-only">{t(`Priority.${priority}`)}</span> : <span>{t(`Priority.${priority}`)}</span>}
    </span>
  )
}

export const DueDate = ({ value, overdue, withTime = false }: { value: string | null; overdue: boolean; withTime?: boolean }) => {
  const { t } = useTranslation('tasks')
  if (!value) return <span className="text-subtle">—</span>
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap', overdue ? 'font-medium text-danger' : 'text-foreground')}>
      {overdue && <AlertTriangle className="size-3.5" aria-label={t('overdue')} />}
      {withTime ? formatDateTime(value) : formatDate(value)}
    </span>
  )
}

export const TaskKey = ({ value }: { value: string }) => <span className="num font-mono text-2xs font-semibold text-primary" dir="ltr">{value}</span>
