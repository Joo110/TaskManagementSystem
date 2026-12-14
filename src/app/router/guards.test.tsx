import { cleanup, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import i18n from '@/app/config/i18n'
import { HomeRedirect, PermissionOutlet, PublicOnly, RequireAuth } from '@/app/router/guards'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { Permissions } from '@/shared/constants/permissions'
import { isNavItemAllowed, navigation } from '@/app/config/navigation'

const signIn = (permissions: string[]) =>
  useAuthStore.setState({ status: 'authenticated', permissions: new Set(permissions), user: null, signOutReason: null })

const renderAt = (path: string) => {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <PublicOnly />, children: [{ index: true, element: <p>login page</p> }] },
      {
        path: '/',
        element: (
          <RequireAuth>
            <PermissionOutlet />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'dashboard', handle: { anyOf: [Permissions.Dashboard.View] }, element: <p>dashboard page</p> },
          { path: 'tasks', handle: { anyOf: [Permissions.Tasks.View] }, element: <p>tasks page</p> },
          { path: 'employees', handle: { anyOf: [Permissions.Employees.View] }, element: <p>employees page</p> },
          { path: 'attendance', element: <p>attendance page</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

beforeAll(async () => {
  await i18n.changeLanguage('en')
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ status: 'anonymous', permissions: new Set(), user: null })
})

describe('route guards', () => {
  it('sends anonymous users to login and keeps the target as redirect', async () => {
    useAuthStore.setState({ status: 'anonymous' })
    const router = renderAt('/employees?page=2')
    expect(await screen.findByText('login page')).toBeInTheDocument()
    expect(router.state.location.search).toBe(`?redirect=${encodeURIComponent('/employees?page=2')}`)
  })

  it('shows the access denied page without the required permission', async () => {
    signIn([Permissions.Tasks.View])
    renderAt('/employees')
    expect(await screen.findByText(i18n.t('errors:forbidden.title'))).toBeInTheDocument()
    expect(screen.queryByText('employees page')).not.toBeInTheDocument()
  })

  it('renders the page when any listed permission is granted', async () => {
    signIn([Permissions.Employees.View])
    renderAt('/employees')
    expect(await screen.findByText('employees page')).toBeInTheDocument()
  })

  it('chooses the home page from permissions', async () => {
    signIn([Permissions.Tasks.View])
    renderAt('/')
    expect(await screen.findByText('tasks page')).toBeInTheDocument()
  })

  it('redirects signed-in users away from login to a safe internal path only', async () => {
    signIn([Permissions.Dashboard.View])
    const router = renderAt('/login?redirect=//evil.example')
    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
  })
})

describe('navigation', () => {
  it('hides items the user cannot access', () => {
    const permissions = new Set<string>([Permissions.Tasks.View])
    const visible = navigation.flatMap((group) => group.items).filter((item) => isNavItemAllowed(item, permissions)).map((item) => item.key)
    expect(visible).toContain('tasks')
    expect(visible).not.toContain('employees')
    expect(visible).not.toContain('roles')
  })
})
