import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/app/config/env'
import { session } from '@/shared/services/session'
import { ApiError, toApiError } from '@/shared/services/apiError'
import type { QueryParams } from '@/shared/types/api'

const anonymousPaths = ['/api/auth/login', '/api/auth/refresh', '/api/auth/forgot-password', '/api/auth/reset-password']

export const serializeParams = (params: QueryParams): string => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      value.forEach((item) => search.append(key, item))
    } else {
      search.append(key, String(value))
    }
  }
  return search.toString()
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  headers: { Accept: 'application/json' },
  paramsSerializer: { serialize: (params) => serializeParams(params as QueryParams) },
})

const isAnonymous = (config: AxiosRequestConfig) => anonymousPaths.some((path) => config.url?.startsWith(path))

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (isAnonymous(config)) return config
  const token = await session.getValidAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  const language = document.documentElement.lang
  if (language) config.headers.set('Accept-Language', language)
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config) {
      const config = error.config as RetriableConfig
      if (!config._retried && !isAnonymous(config) && session.hasStoredSession()) {
        config._retried = true
        const outcome = await session.refresh()
        if (outcome === 'ok') return apiClient.request(config)
        if (outcome === 'network') throw new ApiError({ kind: 'network' })
      }
    }
    throw toApiError(error)
  },
)

export const http = {
  get: async <T,>(url: string, params?: QueryParams, signal?: AbortSignal) =>
    (await apiClient.get<T>(url, { params, signal })).data,
  post: async <T = void,>(url: string, body?: unknown, signal?: AbortSignal) =>
    (await apiClient.post<T>(url, body ?? {}, { signal })).data,
  put: async <T = void,>(url: string, body?: unknown) => (await apiClient.put<T>(url, body ?? {})).data,
  delete: async <T = void,>(url: string) => (await apiClient.delete<T>(url)).data,
  getOptional: async <T,>(url: string, signal?: AbortSignal): Promise<T | null> => {
    const response = await apiClient.get<T>(url, { signal })
    return response.status === 204 ? null : response.data
  },
  download: async (url: string, params?: QueryParams) => {
    const response = await apiClient.get<Blob>(url, { params, responseType: 'blob' })
    return { blob: response.data, fileName: fileNameFromDisposition(response.headers['content-disposition'] as string | undefined) }
  },
  upload: async <T,>(url: string, file: File, onProgress?: (percent: number) => void) => {
    const form = new FormData()
    form.append('file', file)
    const response = await apiClient.post<T>(url, form, {
      onUploadProgress: (event) => {
        if (onProgress && event.total) onProgress(Math.round((event.loaded / event.total) * 100))
      },
    })
    return response.data
  },
}

export const fileNameFromDisposition = (header: string | undefined): string | null => {
  if (!header) return null
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (utf8) return decodeURIComponent(utf8[1])
  const plain = /filename="?([^";]+)"?/i.exec(header)
  return plain ? plain[1] : null
}

export const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
