import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { SortDirection } from '@/shared/types/api'

export interface ListState<F extends Record<string, string>> {
  pageNumber: number
  pageSize: number
  search: string
  sortBy: string | undefined
  sortDirection: SortDirection
  filters: F
}

const reserved = new Set(['page', 'size', 'q', 'sort', 'dir'])

export const useListState = <F extends Record<string, string>>(defaults: { pageSize?: number; sortBy?: string; sortDirection?: SortDirection; filters?: F } = {}) => {
  const [params, setParams] = useSearchParams()

  const state = useMemo<ListState<F>>(() => {
    const filters: Record<string, string> = { ...(defaults.filters ?? {}) }
    params.forEach((value, key) => {
      if (!reserved.has(key)) filters[key] = value
    })
    const pageSize = Number(params.get('size')) || defaults.pageSize || 20
    return {
      pageNumber: Math.max(1, Number(params.get('page')) || 1),
      pageSize: Math.min(100, pageSize),
      search: params.get('q') ?? '',
      sortBy: params.get('sort') ?? defaults.sortBy,
      sortDirection: (params.get('dir') as SortDirection | null) ?? defaults.sortDirection ?? 'Asc',
      filters: filters as F,
    }
  }, [params, defaults.filters, defaults.pageSize, defaults.sortBy, defaults.sortDirection])

  const update = useCallback(
    (changes: Record<string, string | number | undefined | null>, resetPage = true) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value === undefined || value === null || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (resetPage && !('page' in changes)) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const actions = useMemo(
    () => ({
      setPage: (page: number) => update({ page: page > 1 ? page : undefined }, false),
      setPageSize: (size: number) => update({ size }),
      setSearch: (search: string) => update({ q: search }),
      setSort: (sortBy: string, sortDirection: SortDirection) => update({ sort: sortBy, dir: sortDirection }, false),
      setFilter: (key: keyof F & string, value: string | undefined) => update({ [key]: value }),
      setFilters: (values: Partial<Record<keyof F & string, string | undefined>>) => update(values),
      reset: () => setParams(new URLSearchParams(), { replace: true }),
    }),
    [update, setParams],
  )

  const query = useMemo(
    () => ({
      pageNumber: state.pageNumber,
      pageSize: state.pageSize,
      search: state.search || undefined,
      sortBy: state.sortBy,
      sortDirection: state.sortBy ? state.sortDirection : undefined,
    }),
    [state],
  )

  const activeFilterCount = Object.entries(state.filters).filter(([, value]) => value !== '' && value !== undefined).length

  return { state, query, activeFilterCount, ...actions }
}
