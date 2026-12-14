import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Languages, LogOut, Menu, Moon, Search, Settings, Sun, UserRound, Wifi, WifiOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { Avatar } from '@/shared/components/Avatar'
import { DropdownMenu } from '@/shared/components/Popover'
import { Tooltip } from '@/shared/components/Popover'
import { usePreferences } from '@/shared/hooks/usePreferences'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { NotificationBell } from '@/features/notifications/components/NotificationBell'
import { useHubStatus } from '@/features/notifications/hooks/useNotificationHub'
import { GlobalSearch } from '@/app/layouts/GlobalSearch'

export const Topbar = ({ onOpenMenu }: { onOpenMenu: () => void }) => {
  const { t } = useTranslation('nav')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const resolvedTheme = usePreferences((state) => state.resolvedTheme)
  const toggleTheme = usePreferences((state) => state.toggleTheme)
  const language = usePreferences((state) => state.language)
  const setLanguage = usePreferences((state) => state.setLanguage)
  const hubStatus = useHubStatus((state) => state.status)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-surface/85 px-3 backdrop-blur-md sm:gap-3 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label={t('openMenu')}>
        <Menu className="size-5" />
      </Button>
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface-2 px-3 text-sm text-subtle transition-colors hover:border-border-strong sm:max-w-md"
      >
        <Search className="size-4 shrink-0" />
        <span className="truncate">{t('search.trigger')}</span>
        <kbd className="ms-auto hidden rounded border border-border bg-surface px-1.5 font-sans text-[0.7rem] text-subtle md:inline">Ctrl K</kbd>
      </button>
      <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
        <Tooltip content={hubStatus === 'connected' ? t('realtime.connected') : t('realtime.offline')}>
          <span className="hidden size-10 items-center justify-center text-subtle md:flex" aria-label={hubStatus === 'connected' ? t('realtime.connected') : t('realtime.offline')}>
            {hubStatus === 'connected' ? <Wifi className="size-4 text-success" /> : <WifiOff className="size-4" />}
          </span>
        </Tooltip>
        <Button variant="ghost" size="icon" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} aria-label={t('switchLanguage')} title={t('switchLanguage')}>
          <span className="relative">
            <Languages className="size-5" />
          </span>
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={resolvedTheme === 'dark' ? t('lightMode') : t('darkMode')} title={resolvedTheme === 'dark' ? t('lightMode') : t('darkMode')}>
          {resolvedTheme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
        <NotificationBell />
        <DropdownMenu
          trigger={({ toggle, open }) => (
            <button type="button" onClick={toggle} aria-expanded={open} aria-label={t('profileMenu')} className="ms-1 flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-surface-3 sm:rounded-lg sm:pe-2">
              <Avatar name={user?.fullName ?? user?.email} size="sm" />
              <span className="hidden max-w-32 truncate text-sm font-medium xl:inline">{user?.fullName ?? user?.email}</span>
            </button>
          )}
          header={
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.fullName ?? user?.email}</p>
              <p className="truncate text-2xs text-muted" dir="ltr">
                {user?.email}
              </p>
              {user && user.roles.length > 0 && <p className="mt-1 truncate text-2xs text-subtle">{user.roles.join('، ')}</p>}
            </div>
          }
          items={[
            { key: 'profile', label: t('items.profile'), icon: <UserRound className="size-4" />, onSelect: () => navigate('/profile') },
            { key: 'settings', label: t('items.settings'), icon: <Settings className="size-4" />, onSelect: () => navigate('/settings') },
            { key: 'logout', label: t('logout'), icon: <LogOut className="size-4" />, tone: 'danger', dividerBefore: true, onSelect: () => void logout() },
          ]}
        />
      </div>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
