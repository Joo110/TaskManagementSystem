import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { EmptyState, ErrorState, Skeleton } from '@/shared/components/Feedback'
import { Pagination } from '@/shared/components/Pagination'
import type { PagedResult, SortDirection } from '@/shared/types/api'

export interface Column<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  sortKey?: string
  className?: string
  headerClassName?: string
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
  align?: 'start' | 'end' | 'center'
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[] | undefined
  rowKey: (row: T) => string
  loading?: boolean
  error?: unknown
  onRetry?: () => void
  sortBy?: string
  sortDirection?: SortDirection
  onSort?: (sortBy: string, direction: SortDirection) => void
  onRowClick?: (row: T) => void
  rowHref?: (row: T) => string
  empty?: ReactNode
  mobileCard?: (row: T) => ReactNode
  page?: Pick<PagedResult<T>, 'pageNumber' | 'pageSize' | 'totalCount' | 'totalPages'>
  onPageChange?: (page: number) => void
  onPageSizeChange?: (size: number) => void
  rowClassName?: (row: T) => string | undefined
  skeletonRows?: number
  caption?: string
}

const hideClass = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' }
const alignClass = { start: 'text-start', end: 'text-end', center: 'text-center' }

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  onRetry,
  sortBy,
  sortDirection,
  onSort,
  onRowClick,
  empty,
  mobileCard,
  page,
  onPageChange,
  onPageSizeChange,
  rowClassName,
  skeletonRows = 6,
  caption,
}: DataTableProps<T>) {
  const { t } = useTranslation()
  const showSkeleton = loading && !rows
  const isEmpty = !loading && !error && rows !== undefined && rows.length === 0

  const toggleSort = (column: Column<T>) => {
    if (!onSort || !column.sortKey) return
    const nextDirection: SortDirection = sortBy === column.sortKey && sortDirection === 'Asc' ? 'Desc' : 'Asc'
    onSort(column.sortKey, nextDirection)
  }

  if (error && !rows) return <ErrorState error={error} onRetry={onRetry} />

  return (
    <div className={cn('relative', loading && rows && 'opacity-70 transition-opacity')}>
      <div className={cn('scrollbar-thin relative overflow-x-auto', mobileCard && 'hidden md:block')}>
        <table className="w-full min-w-[640px] border-collapse text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-border bg-surface-2">
              {columns.map((column) => {
                const active = column.sortKey !== undefined && sortBy === column.sortKey
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sortDirection === 'Asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      'px-4 py-3 text-2xs font-semibold tracking-wide whitespace-nowrap text-muted',
                      alignClass[column.align ?? 'start'],
                      column.hideBelow && hideClass[column.hideBelow],
                      column.headerClassName,
                    )}
                  >
                    {column.sortKey && onSort ? (
                      <button type="button" onClick={() => toggleSort(column)} className="inline-flex items-center gap-1 rounded hover:text-foreground">
                        {column.header}
                        {active ? (
                          sortDirection === 'Asc' ? (
                            <ArrowUp className="size-3.5 text-primary" />
                          ) : (
                            <ArrowDown className="size-3.5 text-primary" />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {showSkeleton &&
              Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index} className="border-b border-border last:border-0">
                  {columns.map((column) => (
                    <td key={column.key} className={cn('px-4 py-3.5', column.hideBelow && hideClass[column.hideBelow])}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))}
            {rows?.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('border-b border-border transition-colors last:border-0', onRowClick && 'cursor-pointer hover:bg-surface-2', rowClassName?.(row))}
              >
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-4 py-3 align-middle', alignClass[column.align ?? 'start'], column.hideBelow && hideClass[column.hideBelow], column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mobileCard && (
        <div className="divide-y divide-border md:hidden">
          {showSkeleton &&
            Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2 p-4">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          {rows?.map((row) => (
            <div
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (event) => event.key === 'Enter' && onRowClick(row) : undefined}
              role={onRowClick ? 'button' : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              className={cn('p-4', onRowClick && 'cursor-pointer active:bg-surface-2')}
            >
              {mobileCard(row)}
            </div>
          ))}
        </div>
      )}
      {isEmpty && (empty ?? <EmptyState title={t('states.noResults')} description={t('states.noResultsHint')} compact />)}
      {page && onPageChange && rows && rows.length > 0 && (
        <Pagination
          pageNumber={page.pageNumber}
          pageSize={page.pageSize}
          totalCount={page.totalCount}
          totalPages={page.totalPages}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  )
}
