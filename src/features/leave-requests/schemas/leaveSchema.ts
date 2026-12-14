import { z } from 'zod'
import type { TFunction } from 'i18next'
import { leaveTypes } from '@/shared/constants/enums'
import { parseDateOnly } from '@/shared/utils/format'

export const leaveSchema = (t: TFunction) =>
  z
    .object({
      type: z.enum(leaveTypes),
      startDate: z.string().min(1, t('validation:required')),
      endDate: z.string().min(1, t('validation:required')),
      reason: z.string().trim().min(1, t('validation:required')).max(2000, t('validation:maxLength', { max: 2000 })),
    })
    .refine((value) => value.endDate >= value.startDate, { path: ['endDate'], message: t('validation:endAfterStart') })
    .refine((value) => (parseDateOnly(value.endDate).getTime() - parseDateOnly(value.startDate).getTime()) / 86_400_000 <= 180, { path: ['endDate'], message: t('validation:maxRange', { days: 180 }) })

export type LeaveForm = z.infer<ReturnType<typeof leaveSchema>>
