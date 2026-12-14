import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import type { Tone } from '@/shared/components/Badge'

export interface TimelineItem {
  id: string
  title: ReactNode
  description?: ReactNode
  time: ReactNode
  icon?: ReactNode
  tone?: Tone
}

const dotTones: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-muted',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}

export const Timeline = ({ items }: { items: TimelineItem[] }) => (
  <ol className="relative">
    {items.map((item, index) => (
      <li key={item.id} className="relative flex gap-3.5 pb-6 last:pb-0">
        {index < items.length - 1 && <span className="absolute start-4 top-9 bottom-0 w-px bg-border" aria-hidden />}
        <span className={cn('relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-surface', dotTones[item.tone ?? 'neutral'])}>{item.icon}</span>
        <div className="min-w-0 flex-1 pt-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="text-sm font-medium text-foreground">{item.title}</p>
            <time className="text-2xs whitespace-nowrap text-subtle">{item.time}</time>
          </div>
          {item.description && <div className="mt-1 text-sm break-words text-muted">{item.description}</div>}
        </div>
      </li>
    ))}
  </ol>
)
