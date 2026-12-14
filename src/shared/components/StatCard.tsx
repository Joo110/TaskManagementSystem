import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/shared/utils/cn'
import { Skeleton } from '@/shared/components/Feedback'
import type { Tone } from '@/shared/components/Badge'

const iconTones: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-muted',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}

export interface StatCardProps {
  label: ReactNode
  value: ReactNode
  icon: ReactNode
  tone?: Tone
  hint?: ReactNode
  to?: string
  loading?: boolean
}

export const StatCard = ({ label, value, icon, tone = 'primary', hint, to, loading }: StatCardProps) => {
  const body = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted">{label}</p>
        {loading ? <Skeleton className="mt-2 h-8 w-20" /> : <p className="num mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem]">{value}</p>}
        {hint && !loading && <p className="mt-1 text-2xs text-subtle">{hint}</p>}
      </div>
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl', iconTones[tone])}>{icon}</span>
    </div>
  )
  const className = 'block rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-[var(--shadow-card)]'
  return to ? (
    <Link to={to} className={cn(className, 'transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-[var(--shadow-raised)]')}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}
