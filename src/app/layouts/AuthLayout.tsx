import { Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Languages, Moon, Sun, CheckSquare, Clock, LifeBuoy, ShieldCheck } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { usePreferences } from '@/shared/hooks/usePreferences'
import { BrandMark } from '@/app/layouts/BrandMark'

export const AuthLayout = () => {
  const { t } = useTranslation('auth')
  const resolvedTheme = usePreferences((state) => state.resolvedTheme)
  const toggleTheme = usePreferences((state) => state.toggleTheme)
  const language = usePreferences((state) => state.language)
  const setLanguage = usePreferences((state) => state.setLanguage)
  const highlights = [
    { icon: CheckSquare, title: t('highlights.tasks.title'), text: t('highlights.tasks.text') },
    { icon: Clock, title: t('highlights.time.title'), text: t('highlights.time.text') },
    { icon: LifeBuoy, title: t('highlights.support.title'), text: t('highlights.support.text') },
    { icon: ShieldCheck, title: t('highlights.security.title'), text: t('highlights.security.text') },
  ]
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <BrandMark />
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} aria-label={t('nav:switchLanguage')}>
              <Languages className="size-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={resolvedTheme === 'dark' ? t('nav:lightMode') : t('nav:darkMode')}>
              {resolvedTheme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </Button>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
        <p className="text-center text-2xs text-subtle">{t('footer', { year: new Date().getFullYear() })}</p>
      </div>
      <div className="relative hidden overflow-hidden bg-[#1e1b4b] lg:flex lg:flex-col lg:justify-center lg:px-14 xl:px-20">
        <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
          <div className="absolute -top-24 -end-24 size-96 rounded-full bg-[#4f46e5] blur-[120px]" />
          <div className="absolute -bottom-32 -start-16 size-96 rounded-full bg-[#0d9488] blur-[140px] opacity-60" />
        </div>
        <div className="relative max-w-lg text-white">
          <h2 className="text-3xl leading-snug font-bold xl:text-4xl">{t('hero.title')}</h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">{t('hero.subtitle')}</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {highlights.map((item) => (
              <li key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                <item.icon className="size-5 text-[#5eead4]" />
                <p className="mt-3 text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-2xs leading-relaxed text-white/70">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
