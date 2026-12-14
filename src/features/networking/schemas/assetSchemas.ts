import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { assetTypes, maintenanceTypes } from '@/shared/constants/enums'

const ipv4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/
const ipv6 = /^(([0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}|(([0-9A-Fa-f]{1,4}:){0,7}[0-9A-Fa-f]{0,4})?::(([0-9A-Fa-f]{1,4}:){0,7}[0-9A-Fa-f]{0,4})?)$/
const mac = /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/

export const isIpAddress = (value: string) => ipv4.test(value) || ipv6.test(value)

export const assetSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      name: rules.requiredText(200),
      type: z.enum(assetTypes),
      serialNumber: rules.optionalText(100),
      manufacturer: rules.optionalText(100),
      model: rules.optionalText(100),
      ipAddress: z.string().trim().max(45).refine((value) => value === '' || isIpAddress(value), t('assets:validation.ip')),
      macAddress: z.string().trim().refine((value) => value === '' || mac.test(value), t('assets:validation.mac')),
      location: rules.optionalText(200),
      purchaseDate: rules.optionalDate(),
      warrantyExpiresOn: rules.optionalDate(),
      purchaseCost: rules.optionalNumber(0, 9_999_999_999),
      notes: rules.optionalText(4000),
    })
    .refine((value) => !value.purchaseDate || !value.warrantyExpiresOn || value.warrantyExpiresOn >= value.purchaseDate, { path: ['warrantyExpiresOn'], message: t('assets:validation.warranty') })
}

export const maintenanceSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({ type: z.enum(maintenanceTypes), description: rules.requiredText(2000), scheduledAt: z.string().min(1, t('validation:required')), performedById: rules.optionalId(), vendor: rules.optionalText(200) })
}

export type AssetForm = z.infer<ReturnType<typeof assetSchema>>
export type MaintenanceForm = z.infer<ReturnType<typeof maintenanceSchema>>
