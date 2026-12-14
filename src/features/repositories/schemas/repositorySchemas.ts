import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { gitProviders } from '@/shared/constants/enums'

const branchPattern = /^[A-Za-z0-9._/-]+$/

const secretRule = (t: TFunction) =>
  z.string().refine((value) => value === '' || (value.length >= 32 && value.length <= 256), t('repositories:validation.secretLength'))

export const createRepositorySchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({
    name: rules.requiredText(200),
    provider: z.enum(gitProviders),
    url: z
      .string()
      .trim()
      .min(1, t('validation:required'))
      .max(500, t('validation:maxLength', { max: 500 }))
      .refine((value) => value.toLowerCase().startsWith('https://'), t('repositories:validation.https')),
    projectId: z.string().nullable().refine((value) => Boolean(value), t('validation:required')),
    defaultBranch: z.string().trim().max(200).refine((value) => value === '' || branchPattern.test(value), t('repositories:validation.branch')),
    description: rules.optionalText(2000),
    accessToken: z.string().max(500, t('validation:maxLength', { max: 500 })),
    webhookSecret: secretRule(t),
  })
}

export const updateRepositorySchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      name: rules.requiredText(200),
      projectId: z.string().nullable().refine((value) => Boolean(value), t('validation:required')),
      defaultBranch: z.string().trim().min(1, t('validation:required')).max(200).regex(branchPattern, t('repositories:validation.branch')),
      description: rules.optionalText(2000),
      accessToken: z.string().max(500, t('validation:maxLength', { max: 500 })),
      removeAccessToken: z.boolean(),
      webhookSecret: secretRule(t),
    })
    .refine((value) => !(value.removeAccessToken && value.accessToken), { path: ['accessToken'], message: t('repositories:validation.removeOrReplace') })
}

export type CreateRepositoryForm = z.infer<ReturnType<typeof createRepositorySchema>>
export type UpdateRepositoryForm = z.infer<ReturnType<typeof updateRepositorySchema>>
