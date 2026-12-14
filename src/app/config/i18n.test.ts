import { describe, expect, it } from 'vitest'
import i18n, { applyDocumentLanguage } from '@/app/config/i18n'

const modules = import.meta.glob<Record<string, unknown>>('../../locales/*/*.json', { eager: true, import: 'default' })

const flatten = (value: unknown, prefix = ''): string[] =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key))
    : [prefix]

const byLanguage = (language: string) =>
  Object.fromEntries(
    Object.entries(modules)
      .filter(([path]) => path.includes(`/locales/${language}/`))
      .map(([path, content]) => [path.split('/').pop() ?? path, content]),
  )

describe('translations', () => {
  const ar = byLanguage('ar')
  const en = byLanguage('en')

  it('ships the same namespaces for Arabic and English', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort())
    expect(Object.keys(ar).length).toBeGreaterThan(20)
  })

  it.each(Object.keys(byLanguage('ar')))('%s has identical keys in both languages', (file) => {
    expect(flatten(ar[file]).sort()).toEqual(flatten(en[file]).sort())
  })

  it('has no empty strings', () => {
    for (const content of [...Object.values(ar), ...Object.values(en)]) {
      const walk = (value: unknown): void => {
        if (typeof value === 'string') expect(value.trim()).not.toBe('')
        else if (typeof value === 'object' && value !== null) Object.values(value).forEach(walk)
      }
      walk(content)
    }
  })

  it('defaults to Arabic', () => {
    expect(i18n.options.fallbackLng).toEqual(['ar'])
  })

  it('switches document direction with the language', () => {
    applyDocumentLanguage('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.lang).toBe('en')
    applyDocumentLanguage('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement.lang).toBe('ar')
  })
})
