import axios, { type AxiosError } from 'axios'
import type { ProblemDetails } from '@/shared/types/api'

export type ApiErrorKind = 'validation' | 'unauthorized' | 'forbidden' | 'notFound' | 'conflict' | 'business' | 'rateLimited' | 'server' | 'network' | 'timeout' | 'canceled' | 'unknown'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined
  readonly title: string | undefined
  readonly detail: string | undefined
  readonly code: string | undefined
  readonly correlationId: string | undefined
  readonly fieldErrors: Record<string, string[]>

  constructor(init: {
    kind: ApiErrorKind
    status?: number
    title?: string
    detail?: string
    code?: string
    correlationId?: string
    fieldErrors?: Record<string, string[]>
  }) {
    super(init.detail ?? init.title ?? init.kind)
    this.name = 'ApiError'
    this.kind = init.kind
    this.status = init.status
    this.title = init.title
    this.detail = init.detail
    this.code = init.code
    this.correlationId = init.correlationId
    this.fieldErrors = init.fieldErrors ?? {}
  }
}

const kindFromStatus = (status: number): ApiErrorKind => {
  if (status === 400) return 'validation'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'notFound'
  if (status === 409) return 'conflict'
  if (status === 422) return 'business'
  if (status === 429) return 'rateLimited'
  if (status >= 500) return 'server'
  return 'unknown'
}

const camelizeField = (field: string) =>
  field
    .split('.')
    .map((part) => (part.length > 0 ? part[0].toLowerCase() + part.slice(1) : part))
    .join('.')

const isProblem = (value: unknown): value is ProblemDetails => typeof value === 'object' && value !== null

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error
  if (axios.isCancel(error)) return new ApiError({ kind: 'canceled' })
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>
    if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') return new ApiError({ kind: 'timeout' })
    if (!axiosError.response) return new ApiError({ kind: 'network' })
    const { status, data, headers } = axiosError.response
    const problem = isProblem(data) ? data : undefined
    const fieldErrors: Record<string, string[]> = {}
    if (problem?.errors) {
      for (const [field, messages] of Object.entries(problem.errors)) {
        fieldErrors[camelizeField(field)] = messages
      }
    }
    return new ApiError({
      kind: kindFromStatus(status),
      status,
      title: problem?.title,
      detail: problem?.detail,
      code: problem?.code,
      correlationId: problem?.correlationId ?? (headers['x-correlation-id'] as string | undefined),
      fieldErrors,
    })
  }
  return new ApiError({ kind: 'unknown' })
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError
