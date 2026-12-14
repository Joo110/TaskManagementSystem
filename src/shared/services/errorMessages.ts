import i18n from 'i18next'
import { ApiError, toApiError } from '@/shared/services/apiError'

export const describeError = (error: unknown): { title: string; description?: string } => {
  const apiError = error instanceof ApiError ? error : toApiError(error)
  const title = i18n.t(`errors:kinds.${apiError.kind}`)
  if (apiError.kind === 'validation') {
    const messages = Object.values(apiError.fieldErrors).flat()
    return { title, description: messages.length > 0 ? messages.slice(0, 3).join(' • ') : apiError.detail }
  }
  if (apiError.kind === 'business' || apiError.kind === 'conflict' || apiError.kind === 'forbidden') {
    return { title, description: apiError.kind === 'conflict' && !apiError.detail ? i18n.t('errors:conflictHint') : apiError.detail }
  }
  if (apiError.kind === 'server' && apiError.correlationId) {
    return { title, description: i18n.t('errors:reference', { id: apiError.correlationId }) }
  }
  return { title, description: i18n.t(`errors:hints.${apiError.kind}`, { defaultValue: '' }) || undefined }
}
