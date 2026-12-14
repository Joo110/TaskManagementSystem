import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'

export const teamSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({ name: rules.requiredText(150), description: rules.optionalText(2000), departmentId: z.string().nullable().refine((value) => Boolean(value), t('validation:required')), leaderId: rules.optionalId() })
}

export type TeamForm = z.infer<ReturnType<typeof teamSchema>>
