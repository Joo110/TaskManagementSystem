export type Guid = string
export type DateOnly = string
export type IsoDateTime = string

export type SortDirection = 'Asc' | 'Desc'

export interface PageRequest {
  pageNumber?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortDirection?: SortDirection
}

export interface PagedResult<T> {
  items: T[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface DateRangeFilter {
  from?: DateOnly
  to?: DateOnly
}

export interface LookupDto {
  id: Guid
  name: string
}

export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  code?: string
  correlationId?: string
  errors?: Record<string, string[]>
}

export type QueryParams = Record<string, string | number | boolean | string[] | null | undefined>
