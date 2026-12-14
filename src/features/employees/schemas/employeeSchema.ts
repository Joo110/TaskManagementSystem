import { z } from 'zod'
import type { TFunction } from 'i18next'
import { makeRules } from '@/shared/schemas/rules'
import { employmentStatuses, employmentTypes } from '@/shared/constants/enums'

export const employeeSchema = (t: TFunction) => {
  const rules = makeRules(t)
  return z.object({
    fullName: rules.requiredText(200),
    email: rules.email(),
    phone: rules.phone(),
    jobTitle: rules.requiredText(150),
    specialization: rules.optionalText(150),
    departmentId: rules.optionalId(),
    teamId: rules.optionalId(),
    managerId: rules.optionalId(),
    joiningDate: rules.requiredDate(),
    employmentType: z.enum(employmentTypes),
    employmentStatus: z.enum(employmentStatuses),
    notes: rules.optionalText(4000),
  })
}

export type EmployeeForm = z.infer<ReturnType<typeof employeeSchema>>
