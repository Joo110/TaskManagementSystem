import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'

export const roleSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({ name: rules.requiredText(100).regex(/^[A-Za-z0-9 _-]+$/, t('roles:nameFormat')), description: rules.optionalText(500) })
}

export type RoleForm = z.infer<ReturnType<typeof roleSchema>>
