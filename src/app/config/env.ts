const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '')

const parseTimeout = (value: string | undefined) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30000
}

export const env = {
  apiBaseUrl: trimTrailingSlash(import.meta.env.VITE_API_BASE_URL ?? ''),
  apiTimeoutMs: parseTimeout(import.meta.env.VITE_API_TIMEOUT_MS),
  appName: import.meta.env.VITE_APP_NAME || 'Company Management System',
} as const

export const hubUrl = `${env.apiBaseUrl}/hubs/notifications`
