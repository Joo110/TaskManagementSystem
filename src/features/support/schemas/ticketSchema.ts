import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { priorities, ticketCategories } from '@/shared/constants/enums'

export const ticketSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({
    title: rules.requiredText(300),
    description: rules.requiredText(10000),
    category: z.enum(ticketCategories),
    priority: z.enum(priorities),
    departmentId: rules.optionalId(),
    relatedEmployeeId: rules.optionalId(),
    relatedAssetId: rules.optionalId(),
  })
}

export type TicketForm = z.infer<ReturnType<typeof ticketSchema>>
