import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/app/config/i18n'
import { addDays, formatChartDate, formatDuration, formatFileSize, formatNumber, formatPercent, fromLocalInputValue, initials, localeFor, parseDateOnly, startOfWeek, toDateOnly } from '@/shared/utils/format'
import { emptyToNull, numberOrNull, uniqueBy } from '@/shared/utils/objects'

describe('format utilities', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('uses Gregorian Saudi Arabic with Latin digits for Arabic', () => {
    expect(localeFor('ar')).toBe('ar-SA-u-ca-gregory-nu-latn')
    expect(localeFor('en')).toBe('en-GB')
  })

  it('parses date-only values in local time without shifting the day', () => {
    const date = parseDateOnly('2026-03-01')
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(2)
    expect(date.getDate()).toBe(1)
    expect(toDateOnly(date)).toBe('2026-03-01')
    expect(toDateOnly(addDays(date, -1))).toBe('2026-02-28')
  })

  it('starts weeks on the requested day', () => {
    expect(toDateOnly(startOfWeek(parseDateOnly('2026-12-13'), 1))).toBe('2026-12-07')
    expect(toDateOnly(startOfWeek(parseDateOnly('2026-12-13'), 0))).toBe('2026-12-13')
  })

  it('treats backend rates as percentages', () => {
    expect(formatPercent(82.5)).toBe('82.5%')
    expect(formatPercent(0.4, true)).toBe('40%')
    expect(formatPercent(null)).toBe('—')
  })

  it('keeps Latin digits for Arabic numbers', async () => {
    await i18n.changeLanguage('ar')
    expect(formatNumber(1234)).toMatch(/1[,٬]234/)
  })

  it('formats durations, sizes and chart ticks', () => {
    expect(formatDuration(3725)).toBe('01:02:05')
    expect(formatDuration(-5)).toBe('00:00:00')
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(25 * 1024 * 1024)).toBe('25 MB')
    expect(formatChartDate('2026-12-05')).toBe('5/12')
  })

  it('converts local input values to ISO and back to empty', () => {
    expect(fromLocalInputValue('')).toBeNull()
    expect(fromLocalInputValue('2026-12-13T09:30')).toBe(new Date(2026, 11, 13, 9, 30).toISOString())
  })

  it('builds initials for Latin and Arabic names', () => {
    expect(initials('sara al dossari')).toBe('SD')
    expect(initials('فهد الشهري')).toBe('ف‌ا')
    expect(initials('')).toBe('?')
  })
})

describe('object helpers', () => {
  it('turns blank strings into null and parses numbers', () => {
    expect(emptyToNull({ a: ' ', b: 'x', c: 3 })).toEqual({ a: null, b: 'x', c: 3 })
    expect(numberOrNull('12.5')).toBe(12.5)
    expect(numberOrNull('')).toBeNull()
    expect(numberOrNull('abc')).toBeNull()
    expect(uniqueBy([{ id: '1' }, { id: '1' }, { id: '2' }], (item) => item.id)).toHaveLength(2)
  })
})
