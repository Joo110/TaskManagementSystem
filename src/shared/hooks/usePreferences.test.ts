import { afterEach, describe, expect, it } from 'vitest'
import { usePreferences } from '@/shared/hooks/usePreferences'

afterEach(() => {
  usePreferences.getState().setTheme('light')
  usePreferences.getState().setLanguage('ar')
})

describe('preferences', () => {
  it('toggles and persists the theme', () => {
    usePreferences.getState().setTheme('light')
    usePreferences.getState().toggleTheme()
    expect(usePreferences.getState().resolvedTheme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(window.localStorage.getItem('cms.theme')).toBe('dark')
    usePreferences.getState().toggleTheme()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('follows the system theme when set to system', () => {
    usePreferences.getState().setTheme('system')
    expect(usePreferences.getState().resolvedTheme).toBe('light')
  })

  it('persists the language and flips the document direction', async () => {
    usePreferences.getState().setLanguage('en')
    await Promise.resolve()
    expect(window.localStorage.getItem('cms.language')).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    usePreferences.getState().setLanguage('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })
})
