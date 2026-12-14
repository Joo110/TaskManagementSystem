import { useCallback } from 'react'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { isApiError } from '@/shared/services/apiError'

export const useServerErrors = <T extends FieldValues>(setError: UseFormSetError<T>, fields: readonly string[]) =>
  useCallback(
    (error: unknown) => {
      if (!isApiError(error) || error.kind !== 'validation') return false
      let applied = false
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        if (fields.includes(field) && messages[0]) {
          setError(field as Path<T>, { type: 'server', message: messages[0] })
          applied = true
        }
      }
      return applied
    },
    [setError, fields],
  )
