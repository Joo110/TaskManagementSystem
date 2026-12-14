import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

export const supportedLanguages = ['ar', 'en'] as const
export type Language = (typeof supportedLanguages)[number]

const modules = import.meta.glob<Record<string, unknown>>('../../locales/*/*.json', { eager: true, import: 'default' })

const resources: Record<string, Record<string, Record<string, unknown>>> = {}
for (const [path, content] of Object.entries(modules)) {
  const match = /locales\/(\w+)\/([\w-]+)\.json$/.exec(path)
  if (!match) continue
  const [, language, namespace] = match
  resources[language] ??= {}
  resources[language][namespace] = content
}

export const LANGUAGE_STORAGE_KEY = 'cms.language'

export const readStoredLanguage = (): Language => {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return stored === 'en' ? 'en' : 'ar'
  } catch {
    return 'ar'
  }
}

export const applyDocumentLanguage = (language: Language) => {
  const root = document.documentElement
  root.lang = language
  root.dir = language === 'ar' ? 'rtl' : 'ltr'
}

const initialLanguage = typeof window !== 'undefined' ? readStoredLanguage() : 'ar'

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'ar',
  supportedLngs: supportedLanguages,
  defaultNS: 'common',
  ns: Object.keys(resources.ar ?? {}),
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
  showSupportNotice: false,
})

if (typeof document !== 'undefined') applyDocumentLanguage(initialLanguage)

export default i18n
