import { create } from 'zustand'
import i18n, { applyDocumentLanguage, LANGUAGE_STORAGE_KEY, readStoredLanguage, type Language } from '@/app/config/i18n'

export type ThemePreference = 'light' | 'dark' | 'system'

const THEME_KEY = 'cms.theme'
const SIDEBAR_KEY = 'cms.sidebar.collapsed'

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    return
  }
}

const systemPrefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

export const resolveTheme = (preference: ThemePreference): 'light' | 'dark' =>
  preference === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : preference

export const applyTheme = (preference: ThemePreference) => {
  const resolved = resolveTheme(preference)
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
  return resolved
}

const readTheme = (): ThemePreference => {
  const stored = read(THEME_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

interface PreferencesState {
  theme: ThemePreference
  resolvedTheme: 'light' | 'dark'
  language: Language
  sidebarCollapsed: boolean
  setTheme: (theme: ThemePreference) => void
  toggleTheme: () => void
  syncSystemTheme: () => void
  setLanguage: (language: Language) => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

const initialTheme = readTheme()

export const usePreferences = create<PreferencesState>((set, get) => ({
  theme: initialTheme,
  resolvedTheme: resolveTheme(initialTheme),
  language: readStoredLanguage(),
  sidebarCollapsed: read(SIDEBAR_KEY) === 'true',
  setTheme: (theme) => {
    write(THEME_KEY, theme)
    set({ theme, resolvedTheme: applyTheme(theme) })
  },
  toggleTheme: () => get().setTheme(get().resolvedTheme === 'dark' ? 'light' : 'dark'),
  syncSystemTheme: () => {
    if (get().theme === 'system') set({ resolvedTheme: applyTheme('system') })
  },
  setLanguage: (language) => {
    write(LANGUAGE_STORAGE_KEY, language)
    applyDocumentLanguage(language)
    void i18n.changeLanguage(language)
    set({ language })
  },
  setSidebarCollapsed: (collapsed) => {
    write(SIDEBAR_KEY, String(collapsed))
    set({ sidebarCollapsed: collapsed })
  },
}))
