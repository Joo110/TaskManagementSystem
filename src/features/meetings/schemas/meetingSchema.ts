import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'

export const meetingSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z
    .object({
      title: rules.requiredText(300),
      description: rules.optionalText(4000),
      startsAt: z.string().min(1, t('validation:required')),
      endsAt: z.string().min(1, t('validation:required')),
      location: rules.optionalText(300),
      meetingUrl: rules.url(1000),
      projectId: rules.optionalId(),
      clientId: rules.optionalId(),
    })
    .refine((value) => value.endsAt > value.startsAt, { path: ['endsAt'], message: t('validation:endAfterStartTime') })
    .refine((value) => new Date(value.endsAt).getTime() - new Date(value.startsAt).getTime() <= 12 * 3600 * 1000, { path: ['endsAt'], message: t('meetings:validation.maxDuration') })
    .refine((value) => Boolean(value.location.trim() || value.meetingUrl.trim()), { path: ['location'], message: t('meetings:validation.locationOrUrl') })
}

export type MeetingForm = z.infer<ReturnType<typeof meetingSchema>>
