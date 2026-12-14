import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, toApiError } from '@/shared/services/apiError'
import { fileNameFromDisposition, serializeParams } from '@/shared/services/http'

const responseError = (status: number, data: unknown) => {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
  return new AxiosError('failed', 'ERR_BAD_RESPONSE', config, null, { status, statusText: '', data, headers: {}, config })
}

describe('toApiError', () => {
  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'notFound'],
    [409, 'conflict'],
    [422, 'business'],
    [429, 'rateLimited'],
    [500, 'server'],
  ])('maps HTTP %i to %s', (status, kind) => {
    expect(toApiError(responseError(status, { title: 'x' })).kind).toBe(kind)
  })

  it('keeps an existing ApiError untouched', () => {
    const original = new ApiError({ kind: 'conflict' })
    expect(toApiError(original)).toBe(original)
  })

  it('treats timeouts separately from network failures', () => {
    const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
    expect(toApiError(new AxiosError('timeout', 'ECONNABORTED', config)).kind).toBe('timeout')
    expect(toApiError(new AxiosError('down', 'ERR_NETWORK', config)).kind).toBe('network')
  })
})

describe('serializeParams', () => {
  it('repeats array keys and drops empty values', () => {
    expect(serializeParams({ statuses: ['ToDo', 'Blocked'], search: '', pageNumber: 2, projectId: undefined })).toBe('statuses=ToDo&statuses=Blocked&pageNumber=2')
  })
})

describe('fileNameFromDisposition', () => {
  it('prefers the RFC 5987 file name', () => {
    expect(fileNameFromDisposition(`attachment; filename="a.csv"; filename*=UTF-8''%D8%AA%D9%82%D8%B1%D9%8A%D8%B1.csv`)).toBe('تقرير.csv')
    expect(fileNameFromDisposition('attachment; filename="report.csv"')).toBe('report.csv')
    expect(fileNameFromDisposition(undefined)).toBeNull()
  })
})
