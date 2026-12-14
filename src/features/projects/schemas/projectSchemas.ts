import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { priorities } from '@/shared/constants/enums'

export const projectSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      name: rules.requiredText(200),
      code: rules.requiredText(20).regex(/^[A-Za-z0-9][A-Za-z0-9-]*$/, t('validation:codeFormat')),
      description: rules.optionalText(8000),
      clientId: rules.optionalId(),
      managerId: rules.optionalId(),
      departmentId: rules.optionalId(),
      startDate: rules.requiredDate(),
      expectedEndDate: rules.optionalDate(),
      priority: z.enum(priorities),
      budget: rules.optionalNumber(0, 9_999_999_999_999),
      estimatedCost: rules.optionalNumber(0, 9_999_999_999_999),
      actualCost: rules.optionalNumber(0, 9_999_999_999_999),
      notes: rules.optionalText(4000),
    })
    .refine((value) => !value.expectedEndDate || value.expectedEndDate >= value.startDate, { path: ['expectedEndDate'], message: t('validation:endAfterStart') })
}

export const milestoneSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({ title: rules.requiredText(200), description: rules.optionalText(2000), dueDate: rules.requiredDate() })
}

export type ProjectForm = z.infer<ReturnType<typeof projectSchema>>
export type MilestoneForm = z.infer<ReturnType<typeof milestoneSchema>>
