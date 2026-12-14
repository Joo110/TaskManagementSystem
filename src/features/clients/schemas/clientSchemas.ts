import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { contractStatuses } from '@/shared/constants/enums'

export const clientSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({
    companyName: rules.requiredText(200),
    contactPerson: rules.optionalText(200),
    email: rules.optionalEmail(),
    phone: rules.phone(),
    address: rules.optionalText(500),
    website: rules.url(),
    industry: rules.optionalText(100),
    status: z.enum(['Prospect', 'Active', 'Inactive'], t('clients:archiveUseAction')),
    notes: rules.optionalText(4000),
  })
}

export const contractSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      title: rules.requiredText(200),
      contractNumber: rules.requiredText(50),
      startDate: rules.requiredDate(),
      endDate: rules.optionalDate(),
      value: rules.requiredNumber(0, 999_999_999_999),
      currency: z.string().trim().regex(/^[A-Za-z]{3}$/, t('clients:contracts.currencyFormat')),
      status: z.enum(contractStatuses),
      notes: rules.optionalText(4000),
    })
    .refine((value) => !value.endDate || value.endDate >= value.startDate, { path: ['endDate'], message: t('validation:endAfterStart') })
}

export type ClientForm = z.infer<ReturnType<typeof clientSchema>>
export type ContractForm = z.infer<ReturnType<typeof contractSchema>>
