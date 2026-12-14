import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export type Tone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

const tones: Record<Tone, string> = {
  neutral: 'bg-neutral-soft text-muted',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}

const dots: Record<Tone, string> = {
  neutral: 'bg-subtle',
  primary: 'bg-primary',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export const Badge = ({ tone = 'neutral', children, dot = false, className, icon }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string; icon?: ReactNode }) => (
  <span className={cn('inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-2xs font-medium whitespace-nowrap', tones[tone], className)}>
    {dot && <span className={cn('size-1.5 shrink-0 rounded-full', dots[tone])} aria-hidden />}
    {icon}
    <span className="truncate">{children}</span>
  </span>
)
