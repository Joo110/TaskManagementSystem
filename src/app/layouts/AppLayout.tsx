import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Sidebar, SidebarContent } from '@/app/layouts/Sidebar'
import { Topbar } from '@/app/layouts/Topbar'
import { BrandMark } from '@/app/layouts/BrandMark'
import { Drawer } from '@/shared/components/Overlay'
import { PermissionOutlet, RequireAuth } from '@/app/router/guards'
import { useNotificationHub } from '@/features/notifications/hooks/useNotificationHub'
import { useAuthStore } from '@/features/authentication/store/authStore'

export const AppLayout = () => {
  const { t } = useTranslation('nav')
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const status = useAuthStore((state) => state.status)
  useNotificationHub(status === 'authenticated')
  useEffect(() => setMenuOpen(false), [location.pathname])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])
  return (
    <RequireAuth>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {t('skipToContent')}
      </a>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenMenu={() => setMenuOpen(true)} />
          <main id="main" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <PermissionOutlet />
          </main>
        </div>
      </div>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="start" title={<BrandMark />} widthClass="max-w-[18rem]">
        <div className="-m-5 flex h-full flex-col">
          <SidebarContent collapsed={false} onNavigate={() => setMenuOpen(false)} />
        </div>
      </Drawer>
    </RequireAuth>
  )
}
