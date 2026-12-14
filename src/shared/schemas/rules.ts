import { z } from 'zod'
import type { TFunction } from 'i18next'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9 ()-]{6,25}$/

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

const isNumberInRange = (value: string, min: number, max: number) => {
  if (value.trim() === '') return false
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= min && parsed <= max
}

export const makeRules = (t: TFunction) => ({
  requiredText: (max: number) =>
    z.string().trim().min(1, t('validation:required')).max(max, t('validation:maxLength', { max })),
  optionalText: (max: number) => z.string().trim().max(max, t('validation:maxLength', { max })),
  email: () =>
    z.string().trim().min(1, t('validation:required')).max(256, t('validation:maxLength', { max: 256 })).regex(emailPattern, t('validation:email')),
  optionalEmail: () =>
    z.string().trim().max(256, t('validation:maxLength', { max: 256 })).refine((value) => value === '' || emailPattern.test(value), t('validation:email')),
  phone: () => z.string().trim().refine((value) => value === '' || phonePattern.test(value), t('validation:phone')),
  url: (max = 500) => z.string().trim().max(max, t('validation:maxLength', { max })).refine((value) => value === '' || isHttpUrl(value), t('validation:url')),
  requiredId: () => z.string({ error: t('validation:required') }).min(1, t('validation:required')),
  optionalId: () => z.string().nullable(),
  requiredDate: () => z.string().min(1, t('validation:required')),
  optionalDate: () => z.string(),
  requiredNumber: (min: number, max: number) =>
    z.string().refine((value) => isNumberInRange(value, min, max), t('validation:numberRange', { min, max })),
  optionalNumber: (min: number, max: number) =>
    z.string().refine((value) => value.trim() === '' || isNumberInRange(value, min, max), t('validation:numberRange', { min, max })),
  strongPassword: () =>
    z
      .string()
      .min(12, t('validation:passwordLength', { min: 12 }))
      .max(128, t('validation:maxLength', { max: 128 }))
      .regex(/[A-Z]/, t('validation:passwordUpper'))
      .regex(/[a-z]/, t('validation:passwordLower'))
      .regex(/[0-9]/, t('validation:passwordDigit'))
      .regex(/[^a-zA-Z0-9]/, t('validation:passwordSymbol')),
})

export type Rules = ReturnType<typeof makeRules>
