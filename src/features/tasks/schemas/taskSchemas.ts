import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { priorities } from '@/shared/constants/enums'

const dueAfterStart = (value: { startDate: string; dueDate: string }) => !value.startDate || !value.dueDate || value.dueDate.slice(0, 10) >= value.startDate

export const createTaskSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      projectId: z.string().nullable().refine((value) => Boolean(value), t('validation:required')),
      parentTaskId: rules.optionalId(),
      title: rules.requiredText(300),
      description: rules.optionalText(20000),
      assigneeId: rules.optionalId(),
      teamId: rules.optionalId(),
      priority: z.enum(priorities),
      startDate: rules.optionalDate(),
      dueDate: rules.optionalDate(),
      estimatedHours: rules.optionalNumber(0, 10000),
    })
    .refine(dueAfterStart, { path: ['dueDate'], message: t('tasks:validation.dueAfterStart') })
}

export const updateTaskSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      title: rules.requiredText(300),
      description: rules.optionalText(20000),
      priority: z.enum(priorities),
      startDate: rules.optionalDate(),
      dueDate: rules.optionalDate(),
      estimatedHours: rules.optionalNumber(0, 10000),
      completionPercentage: rules.optionalNumber(0, 99),
    })
    .refine(dueAfterStart, { path: ['dueDate'], message: t('tasks:validation.dueAfterStart') })
}

export type CreateTaskForm = z.infer<ReturnType<typeof createTaskSchema>>
export type UpdateTaskForm = z.infer<ReturnType<typeof updateTaskSchema>>
