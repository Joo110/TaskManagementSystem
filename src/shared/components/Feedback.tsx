import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Inbox, Lock, RefreshCw, SearchX, WifiOff } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { cn } from '@/shared/utils/cn'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('skeleton rounded-md', className)} aria-hidden />

export const SkeletonLines = ({ lines = 3 }: { lines?: number }) => (
  <div className="space-y-2.5" aria-busy>
    {Array.from({ length: lines }, (_, index) => (
      <Skeleton key={index} className={cn('h-4', index === lines - 1 ? 'w-2/3' : 'w-full')} />
    ))}
  </div>
)

export const CardSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
    <Skeleton className="mb-5 h-5 w-40" />
    <SkeletonLines lines={rows} />
  </div>
)

export interface EmptyStateProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
}

export const EmptyState = ({ title, description, icon, action, compact, className }: EmptyStateProps) => (
  <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-14', className)}>
    <span className={cn('flex items-center justify-center rounded-2xl bg-surface-3 text-subtle', compact ? 'size-10' : 'size-14')}>
      {icon ?? <Inbox className={compact ? 'size-5' : 'size-7'} aria-hidden />}
    </span>
    <div className="max-w-sm">
      <p className={cn('font-semibold text-foreground', compact ? 'text-sm' : 'text-base')}>{title}</p>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>
)

export const ErrorState = ({ error, onRetry, compact, className }: { error: unknown; onRetry?: () => void; compact?: boolean; className?: string }) => {
  const { t } = useTranslation()
  const { title, description } = describeError(error)
  const kind = isApiError(error) ? error.kind : 'unknown'
  const icon =
    kind === 'network' || kind === 'timeout' ? (
      <WifiOff className="size-6" />
    ) : kind === 'forbidden' ? (
      <Lock className="size-6" />
    ) : kind === 'notFound' ? (
      <SearchX className="size-6" />
    ) : (
      <AlertTriangle className="size-6" />
    )
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      <span className="flex size-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">{icon}</span>
      <div className="max-w-md">
        <p className="font-semibold">{title}</p>
        {description && <p className="mt-1 text-sm break-words text-muted">{description}</p>}
      </div>
      {onRetry && kind !== 'forbidden' && kind !== 'notFound' && (
        <Button variant="outline" size="sm" icon={<RefreshCw className="size-4" />} onClick={onRetry}>
          {t('actions.retry')}
        </Button>
      )}
    </div>
  )
}

export const ProgressBar = ({ value, tone = 'primary', className, showLabel = false }: { value: number; tone?: 'primary' | 'success' | 'warning' | 'danger' | 'accent'; className?: string; showLabel?: boolean }) => {
  const clamped = Math.max(0, Math.min(100, value))
  const color = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', accent: 'bg-accent' }[tone]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${clamped}%` }} />
      </div>
      {showLabel && <span className="num w-10 text-end text-2xs font-semibold text-muted">{clamped}%</span>}
    </div>
  )
}

export const progressTone = (value: number, behind = false) => (behind ? 'warning' : value >= 100 ? 'success' : 'primary') as 'primary' | 'success' | 'warning'

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
  hidden?: boolean
  wide?: boolean
}

export const DescriptionList = ({ items, columns = 2 }: { items: DescriptionItem[]; columns?: 1 | 2 | 3 }) => (
  <dl className={cn('grid gap-x-6 gap-y-5', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-2 lg:grid-cols-3')}>
    {items
      .filter((item) => !item.hidden)
      .map((item, index) => (
        <div key={index} className={cn('min-w-0', item.wide && 'sm:col-span-full')}>
          <dt className="text-2xs font-medium tracking-wide text-subtle">{item.label}</dt>
          <dd className="mt-1 text-sm break-words text-foreground">{item.value ?? '—'}</dd>
        </div>
      ))}
  </dl>
)
