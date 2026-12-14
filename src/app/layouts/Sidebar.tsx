import { useState } from 'react'
import { NavLink } from 'react-router'
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { navigation, isNavItemAllowed, type NavItem } from '@/app/config/navigation'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { usePreferences } from '@/shared/hooks/usePreferences'
import { Tooltip } from '@/shared/components/Popover'
import { BrandMark } from '@/app/layouts/BrandMark'
import { cn } from '@/shared/utils/cn'

const NavEntry = ({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) => {
  const { t } = useTranslation('nav')
  const Icon = item.icon
  const link = (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg text-sm font-medium transition-colors',
          collapsed ? 'h-10 w-10 justify-center' : 'h-10 px-3',
          isActive ? 'bg-sidebar-active text-primary' : 'text-muted hover:bg-surface-3 hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn('size-[1.15rem] shrink-0', isActive ? 'text-primary' : 'text-subtle group-hover:text-foreground')} aria-hidden />
          {collapsed ? <span className="sr-only">{t(`items.${item.key}`)}</span> : <span className="truncate">{t(`items.${item.key}`)}</span>}
        </>
      )}
    </NavLink>
  )
  return collapsed ? (
    <Tooltip content={t(`items.${item.key}`)} side="inline-end">
      {link}
    </Tooltip>
  ) : (
    link
  )
}

export const SidebarContent = ({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) => {
  const { t } = useTranslation('nav')
  const permissions = useAuthStore((state) => state.permissions)
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set())
  const groups = navigation.map((group) => ({ ...group, items: group.items.filter((item) => isNavItemAllowed(item, permissions)) })).filter((group) => group.items.length > 0)
  const toggle = (key: string) =>
    setClosedGroups((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  return (
    <nav aria-label={t('main')} className={cn('scrollbar-thin flex-1 overflow-y-auto py-4', collapsed ? 'px-2.5' : 'px-3')}>
      {groups.map((group) => {
        const closed = closedGroups.has(group.key)
        return (
          <div key={group.key} className="mb-4 last:mb-0">
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-border first:hidden" />
            ) : (
              <button
                type="button"
                onClick={() => toggle(group.key)}
                aria-expanded={!closed}
                className="mb-1 flex w-full items-center justify-between rounded px-3 py-1 text-[0.7rem] font-semibold tracking-wider text-subtle uppercase hover:text-muted"
              >
                {t(`groups.${group.key}`)}
                <ChevronDown className={cn('size-3.5 transition-transform', closed && '-rotate-90 rtl:rotate-90')} />
              </button>
            )}
            {(!closed || collapsed) && (
              <ul className={cn('space-y-0.5', collapsed && 'flex flex-col items-center')}>
                {group.items.map((item) => (
                  <li key={item.key}>
                    <NavEntry item={item} collapsed={collapsed} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export const Sidebar = () => {
  const { t } = useTranslation('nav')
  const collapsed = usePreferences((state) => state.sidebarCollapsed)
  const setCollapsed = usePreferences((state) => state.setSidebarCollapsed)
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  return (
    <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col border-e border-border bg-sidebar transition-[width] duration-200 lg:flex', collapsed ? 'w-[4.5rem]' : 'w-64')}>
      <div className={cn('flex h-16 items-center border-b border-border', collapsed ? 'justify-center px-2' : 'gap-3 px-5')}>
        <BrandMark compact />
        {!collapsed && (
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-base font-bold text-foreground">{t('company')}</span>
            <span className="truncate text-xs text-subtle">{t('subtitle')}</span>
          </div>
        )}
      </div>
      <SidebarContent collapsed={collapsed} />
      <div className={cn('border-t border-border p-3', collapsed && 'flex justify-center')}>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className={cn('flex h-9 items-center gap-2 rounded-lg text-sm text-muted transition-colors hover:bg-surface-3 hover:text-foreground', collapsed ? 'w-9 justify-center' : 'w-full px-3')}
          aria-label={collapsed ? t('expand') : t('collapse')}
        >
          <CollapseIcon className="size-4 rtl:-scale-x-100" />
          {!collapsed && <span>{t('collapse')}</span>}
        </button>
      </div>
    </aside>
  )
}