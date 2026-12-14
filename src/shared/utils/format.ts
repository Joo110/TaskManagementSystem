import i18n from 'i18next'

export const localeFor = (language: string) => (language === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB')

const currentLocale = () => localeFor(i18n.language || 'ar')

const formatterCache = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat | Intl.RelativeTimeFormat>()

const cached = <T extends Intl.DateTimeFormat | Intl.NumberFormat | Intl.RelativeTimeFormat>(key: string, create: () => T): T => {
  const existing = formatterCache.get(key)
  if (existing) return existing as T
  const created = create()
  formatterCache.set(key, created)
  return created
}

export const parseDateOnly = (value: string): Date => {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const toDateOnly = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const todayDateOnly = () => toDateOnly(new Date())

const asDate = (value: string | Date) => (value instanceof Date ? value : /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseDateOnly(value) : new Date(value))

export const formatDate = (value: string | Date | null | undefined, style: 'medium' | 'short' | 'long' = 'medium') => {
  if (!value) return '—'
  const date = asDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  const locale = currentLocale()
  return cached(`d:${locale}:${style}`, () => new Intl.DateTimeFormat(locale, { dateStyle: style })).format(date)
}

export const formatDateTime = (value: string | Date | null | undefined) => {
  if (!value) return '—'
  const date = asDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  const locale = currentLocale()
  return cached(`dt:${locale}`, () => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })).format(date)
}

export const formatTime = (value: string | Date | null | undefined) => {
  if (!value) return '—'
  const date = asDate(value)
  const locale = currentLocale()
  return cached(`t:${locale}`, () => new Intl.DateTimeFormat(locale, { timeStyle: 'short' })).format(date)
}

export const formatMonthYear = (date: Date) => {
  const locale = currentLocale()
  return cached(`my:${locale}`, () => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })).format(date)
}

export const formatWeekday = (date: Date, width: 'short' | 'long' = 'short') => {
  const locale = currentLocale()
  return cached(`wd:${locale}:${width}`, () => new Intl.DateTimeFormat(locale, { weekday: width })).format(date)
}

export const formatNumber = (value: number | null | undefined, maximumFractionDigits = 0) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const locale = currentLocale()
  return cached(`n:${locale}:${maximumFractionDigits}`, () => new Intl.NumberFormat(locale, { maximumFractionDigits })).format(value)
}

export const formatPercent = (value: number | null | undefined, fromRatio = false) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const locale = currentLocale()
  const ratio = fromRatio ? value : value / 100
  return cached(`p:${locale}`, () => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })).format(ratio)
}

export const formatCurrency = (value: number | null | undefined, currency = 'SAR') => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const locale = currentLocale()
  try {
    return cached(`c:${locale}:${currency}`, () => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 })).format(value)
  } catch {
    return `${formatNumber(value, 2)} ${currency}`
  }
}

export const formatHours = (hours: number | null | undefined) => {
  if (hours === null || hours === undefined) return '—'
  return `${formatNumber(hours, 1)} ${i18n.t('common:units.hoursShort')}`
}

export const formatMinutes = (minutes: number | null | undefined) => {
  if (minutes === null || minutes === undefined) return '—'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (h === 0) return `${formatNumber(m)} ${i18n.t('common:units.minutesShort')}`
  return `${formatNumber(h)} ${i18n.t('common:units.hoursShort')} ${m > 0 ? `${formatNumber(m)} ${i18n.t('common:units.minutesShort')}` : ''}`.trim()
}

export const formatDuration = (totalSeconds: number) => {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  return [h, m, s].map((part) => String(part).padStart(2, '0')).join(':')
}

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${formatNumber(bytes)} B`
  if (bytes < 1024 * 1024) return `${formatNumber(bytes / 1024, 1)} KB`
  return `${formatNumber(bytes / (1024 * 1024), 1)} MB`
}

export const formatRelative = (value: string | Date | null | undefined) => {
  if (!value) return '—'
  const date = asDate(value)
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000)
  const locale = currentLocale()
  const rtf = cached(`r:${locale}`, () => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })) as Intl.RelativeTimeFormat
  const abs = Math.abs(diffSeconds)
  if (abs < 60) return rtf.format(diffSeconds, 'second')
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSeconds / 86400), 'day')
  return formatDate(date)
}

export const toLocalInputValue = (iso: string | null | undefined) => {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export const fromLocalInputValue = (value: string | null | undefined) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export const startOfWeek = (date: Date, weekStartsOn = 0) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff = (result.getDay() - weekStartsOn + 7) % 7
  result.setDate(result.getDate() - diff)
  return result
}

export const addDays = (date: Date, days: number) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export const initials = (name: string | null | undefined) => {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : ''
  const arabic = /[\u0600-\u06FF]/.test(first + last)
  return arabic ? `${first}\u200c${last}` : (first + last).toUpperCase()
}

export const formatChartDate = (value: string) => {
  const date = parseDateOnly(value)
  return `${date.getDate()}/${date.getMonth() + 1}`
}
