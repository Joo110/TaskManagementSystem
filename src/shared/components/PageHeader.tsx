import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export interface Crumb {
  label: string
  to?: string
}

export const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  const { i18n } = useTranslation()
  const Separator = i18n.dir() === 'rtl' ? ChevronLeft : ChevronRight
  return (
    <nav aria-label="breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1 text-2xs text-subtle">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1">
            {index > 0 && <Separator className="size-3.5" aria-hidden />}
            {item.to && index < items.length - 1 ? (
              <Link to={item.to} className="rounded transition-colors hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span aria-current={index === items.length - 1 ? 'page' : undefined} className="max-w-[18rem] truncate text-muted">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  breadcrumbs?: Crumb[]
  meta?: ReactNode
  leading?: ReactNode
}

export const PageHeader = ({ title, description, actions, breadcrumbs, meta, leading }: PageHeaderProps) => (
  <header className="mb-6">
    {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        {leading}
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-sm text-muted">{description}</p>}
          {meta && <div className="mt-2.5 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 md:justify-end">{actions}</div>}
    </div>
  </header>
)
