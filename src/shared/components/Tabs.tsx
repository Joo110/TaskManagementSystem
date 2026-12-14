import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { cn } from '@/shared/utils/cn'

export interface TabItem {
  key: string
  label: ReactNode
  icon?: ReactNode
  count?: number
  hidden?: boolean
}

export const Tabs = ({ items, value, onChange, className }: { items: TabItem[]; value: string; onChange: (key: string) => void; className?: string }) => (
  <div className={cn('scrollbar-thin relative -mx-1 overflow-x-auto px-1', className)}>
    <div role="tablist" className="flex min-w-max gap-1 border-b border-border">
      {items
        .filter((item) => !item.hidden)
        .map((item) => {
          const active = item.key === value
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.key)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                active ? 'border-primary text-primary' : 'border-transparent text-muted hover:border-border-strong hover:text-foreground',
              )}
            >
              {item.icon}
              {item.label}
              {item.count !== undefined && (
                <span className={cn('num rounded-full px-1.5 text-2xs', active ? 'bg-primary-soft text-primary-soft-foreground' : 'bg-surface-3 text-muted')}>{item.count}</span>
              )}
            </button>
          )
        })}
    </div>
  </div>
)

export const useTabParam = (items: TabItem[], fallback: string, param = 'tab') => {
  const [params, setParams] = useSearchParams()
  const visible = items.filter((item) => !item.hidden).map((item) => item.key)
  const requested = params.get(param)
  const value = requested && visible.includes(requested) ? requested : visible.includes(fallback) ? fallback : (visible[0] ?? fallback)
  const setValue = (key: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams()
        current.forEach((v, k) => {
          if (k === param) return
          if (['page', 'size', 'q', 'sort', 'dir'].includes(k)) return
          next.set(k, v)
        })
        if (key !== fallback) next.set(param, key)
        return next
      },
      { replace: true },
    )
  return [value, setValue] as const
}

export const SegmentedControl = <T extends string,>({ options, value, onChange, size = 'md' }: { options: { value: T; label: ReactNode; icon?: ReactNode }[]; value: T; onChange: (value: T) => void; size?: 'sm' | 'md' }) => (
  <div role="radiogroup" className="inline-flex rounded-[var(--radius-control)] border border-border bg-surface-2 p-0.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={option.value === value}
        onClick={() => onChange(option.value)}
        className={cn(
          'flex items-center gap-1.5 rounded-[8px] font-medium transition-colors',
          size === 'sm' ? 'px-2.5 py-1 text-2xs' : 'px-3 py-1.5 text-sm',
          option.value === value ? 'bg-surface text-foreground shadow-[var(--shadow-card)]' : 'text-muted hover:text-foreground',
        )}
      >
        {option.icon}
        {option.label}
      </button>
    ))}
  </div>
)
