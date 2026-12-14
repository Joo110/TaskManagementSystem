import { describe, expect, it } from 'vitest'
import type { TFunction } from 'i18next'
import i18n from '@/app/config/i18n'
import { isHttpUrl, makeRules } from '@/shared/schemas/rules'
import { changePasswordSchema, loginSchema, resetPasswordSchema } from '@/features/authentication/schemas'
import { leaveSchema } from '@/features/leave-requests/schemas/leaveSchema'

const t = i18n.getFixedT('en') as TFunction
const rules = makeRules(t)

describe('shared rules', () => {
  it('accepts only http and https URLs', () => {
    expect(isHttpUrl('https://github.com/org/repo')).toBe(true)
    expect(isHttpUrl('javascript:alert(1)')).toBe(false)
    expect(rules.url().safeParse('').success).toBe(true)
    expect(rules.url().safeParse('ftp://host').success).toBe(false)
  })

  it('enforces the backend password policy', () => {
    const password = rules.strongPassword()
    expect(password.safeParse('Short1!').success).toBe(false)
    expect(password.safeParse('alllowercase123!').success).toBe(false)
    expect(password.safeParse('NoDigitsHere!!').success).toBe(false)
    expect(password.safeParse('Valid-Passw0rd').success).toBe(true)
  })

  it('validates numeric ranges given as text', () => {
    expect(rules.requiredNumber(0, 100).safeParse('50').success).toBe(true)
    expect(rules.requiredNumber(0, 100).safeParse('101').success).toBe(false)
    expect(rules.optionalNumber(0, 10).safeParse('').success).toBe(true)
  })
})

describe('feature schemas', () => {
  it('requires a valid email on login and localizes the message', () => {
    const result = loginSchema(t).safeParse({ email: 'nope', password: 'x', remember: false })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toBe(t('validation:email'))
    const arabic = loginSchema(i18n.getFixedT('ar') as TFunction).safeParse({ email: '', password: '', remember: false })
    expect(arabic.error?.issues[0].message).toBe(i18n.getFixedT('ar')('validation:required'))
  })

  it('rejects mismatched or reused passwords', () => {
    expect(resetPasswordSchema(t).safeParse({ newPassword: 'Valid-Passw0rd', confirmPassword: 'Other-Passw0rd' }).success).toBe(false)
    const reused = changePasswordSchema(t).safeParse({ currentPassword: 'Valid-Passw0rd', newPassword: 'Valid-Passw0rd', confirmPassword: 'Valid-Passw0rd' })
    expect(reused.success).toBe(false)
    expect(reused.error?.issues.map((issue) => issue.path.join('.'))).toContain('newPassword')
  })

  it('validates leave date ranges', () => {
    const base = { type: 'Annual' as const, reason: 'Family trip' }
    expect(leaveSchema(t).safeParse({ ...base, startDate: '2026-12-20', endDate: '2026-12-24' }).success).toBe(true)
    expect(leaveSchema(t).safeParse({ ...base, startDate: '2026-12-20', endDate: '2026-12-19' }).success).toBe(false)
    expect(leaveSchema(t).safeParse({ ...base, startDate: '2026-01-01', endDate: '2026-12-31' }).success).toBe(false)
  })
})
