import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'

export const departmentSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({ name: rules.requiredText(150), description: rules.optionalText(2000), managerId: rules.optionalId() })
}

export type DepartmentForm = z.infer<ReturnType<typeof departmentSchema>>
