import { useEffect, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useMatches } from 'react-router'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { homePathFor } from '@/app/config/navigation'
import { PageSpinner } from '@/shared/components/Spinner'
import { ForbiddenPage } from '@/app/router/StatusPages'
import type { Permission } from '@/shared/constants/permissions'

export interface RouteHandle {
  anyOf?: Permission[]
}

export const AuthBootstrap = ({ children }: { children: ReactNode }) => {
  const status = useAuthStore((state) => state.status)
  const initialize = useAuthStore((state) => state.initialize)
  useEffect(() => {
    if (status === 'initializing') void initialize()
  }, [status, initialize])
  if (status === 'initializing') return <PageSpinner />
  return children
}

export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const status = useAuthStore((state) => state.status)
  const location = useLocation()
  if (status !== 'authenticated') {
    const redirect = `${location.pathname}${location.search}`
    return <Navigate to={`/login${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} replace />
  }
  return children
}

export const PublicOnly = () => {
  const status = useAuthStore((state) => state.status)
  const permissions = useAuthStore((state) => state.permissions)
  const location = useLocation()
  if (status === 'authenticated') {
    const redirect = new URLSearchParams(location.search).get('redirect')
    const safe = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : homePathFor(permissions)
    return <Navigate to={safe} replace />
  }
  return <Outlet />
}

export const PermissionOutlet = () => {
  const matches = useMatches()
  const permissions = useAuthStore((state) => state.permissions)
  const denied = matches.some((match) => {
    const handle = match.handle as RouteHandle | undefined
    return handle?.anyOf !== undefined && !handle.anyOf.some((permission) => permissions.has(permission))
  })
  return denied ? <ForbiddenPage /> : <Outlet />
}

export const HomeRedirect = () => {
  const permissions = useAuthStore((state) => state.permissions)
  return <Navigate to={homePathFor(permissions)} replace />
}
