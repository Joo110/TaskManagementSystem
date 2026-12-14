import { useEffect, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import i18n from '@/app/config/i18n'
import { queryClient } from '@/shared/services/queryClient'
import { usePreferences } from '@/shared/hooks/usePreferences'
import { Toaster } from '@/shared/components/Toaster'
import { ErrorBoundary } from '@/app/providers/ErrorBoundary'

const ThemeSync = () => {
  const syncSystemTheme = usePreferences((state) => state.syncSystemTheme)
  const resolvedTheme = usePreferences((state) => state.resolvedTheme)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', syncSystemTheme)
    return () => media.removeEventListener('change', syncSystemTheme)
  }, [syncSystemTheme])
  useEffect(() => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', resolvedTheme === 'dark' ? '#0b1020' : '#f4f6fa'))
  }, [resolvedTheme])
  return null
}

const TitleSync = () => {
  const language = usePreferences((state) => state.language)
  useEffect(() => {
    document.title = i18n.t('common:app.name')
  }, [language])
  return null
}

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <ErrorBoundary>
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <ThemeSync />
        <TitleSync />
        {children}
        <Toaster />
      </QueryClientProvider>
    </I18nextProvider>
  </ErrorBoundary>
)
