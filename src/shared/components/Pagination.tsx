import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { formatNumber } from '@/shared/utils/format'

export interface PaginationProps {
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
}

const pageWindow = (current: number, total: number): (number | 'gap')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const result: (number | 'gap')[] = []
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push('gap')
    result.push(page)
  })
  return result
}

export const Pagination = ({ pageNumber, pageSize, totalCount, totalPages, onPageChange, onPageSizeChange }: PaginationProps) => {
  const { t, i18n } = useTranslation()
  const rtl = i18n.dir() === 'rtl'
  const Prev = rtl ? ChevronRight : ChevronLeft
  const Next = rtl ? ChevronLeft : ChevronRight
  if (totalCount === 0) return null
  const from = (pageNumber - 1) * pageSize + 1
  const to = Math.min(pageNumber * pageSize, totalCount)
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="num">{t('pagination.range', { from: formatNumber(from), to: formatNumber(to), total: formatNumber(totalCount) })}</span>
        {onPageSizeChange && (
          <select
            aria-label={t('pagination.pageSize')}
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-8 rounded-lg border border-border-strong bg-surface px-2 text-2xs"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {t('pagination.perPage', { count: size })}
              </option>
            ))}
          </select>
        )}
      </div>
      <nav className="flex items-center gap-1" aria-label={t('pagination.label')}>
        <Button variant="ghost" size="icon-sm" disabled={pageNumber <= 1} onClick={() => onPageChange(pageNumber - 1)} aria-label={t('pagination.previous')}>
          <Prev className="size-4" />
        </Button>
        <div className="hidden items-center gap-1 sm:flex">
          {pageWindow(pageNumber, totalPages).map((page, index) =>
            page === 'gap' ? (
              <span key={`gap-${index}`} className="px-1 text-subtle">
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === pageNumber ? 'page' : undefined}
                className={
                  page === pageNumber
                    ? 'num h-9 min-w-9 rounded-lg bg-primary px-2 text-sm font-semibold text-primary-foreground'
                    : 'num h-9 min-w-9 rounded-lg px-2 text-sm text-muted hover:bg-surface-3 hover:text-foreground'
                }
              >
                {formatNumber(page)}
              </button>
            ),
          )}
        </div>
        <span className="num px-2 text-sm text-muted sm:hidden">
          {formatNumber(pageNumber)} / {formatNumber(totalPages)}
        </span>
        <Button variant="ghost" size="icon-sm" disabled={pageNumber >= totalPages} onClick={() => onPageChange(pageNumber + 1)} aria-label={t('pagination.next')}>
          <Next className="size-4" />
        </Button>
      </nav>
    </div>
  )
}
