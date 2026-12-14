import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'

export const loginSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({
    email: rules.email(),
    password: z.string().min(1, t('validation:required')).max(128, t('validation:maxLength', { max: 128 })),
    remember: z.boolean(),
  })
}

export const forgotPasswordSchema = (t: TFunction) => z.object({ email: makeRules(t).email() })

export const resetPasswordSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({ newPassword: rules.strongPassword(), confirmPassword: z.string().min(1, t('validation:required')) })
    .refine((value) => value.newPassword === value.confirmPassword, { path: ['confirmPassword'], message: t('validation:passwordMismatch') })
}

export const changePasswordSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      currentPassword: z.string().min(1, t('validation:required')).max(128),
      newPassword: rules.strongPassword(),
      confirmPassword: z.string().min(1, t('validation:required')),
    })
    .refine((value) => value.newPassword === value.confirmPassword, { path: ['confirmPassword'], message: t('validation:passwordMismatch') })
    .refine((value) => value.newPassword !== value.currentPassword, { path: ['newPassword'], message: t('validation:passwordSame') })
}

export type LoginForm = z.infer<ReturnType<typeof loginSchema>>
export type ForgotPasswordForm = z.infer<ReturnType<typeof forgotPasswordSchema>>
export type ResetPasswordForm = z.infer<ReturnType<typeof resetPasswordSchema>>
export type ChangePasswordForm = z.infer<ReturnType<typeof changePasswordSchema>>
