import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http as mswHttp, HttpResponse } from 'msw'
import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import i18n from '@/app/config/i18n'
import LoginPage from '@/features/authentication/pages/LoginPage'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { queryClient } from '@/shared/services/queryClient'
import { session } from '@/shared/services/session'
import { API, server, tokens } from '@/test/server'

const me = { userId: 'u1', employeeId: 'e1', email: 'admin@company.sa', fullName: 'Admin User', isActive: true, roles: ['Admin'], permissions: ['Dashboard.View'] }

const renderLogin = () => {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '/projects', element: <p>projects page</p> },
      { path: '/', element: <p>home page</p> },
    ],
    { initialEntries: ['/login?redirect=/projects'] },
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

beforeAll(async () => {
  server.listen({ onUnhandledRequest: 'error' })
  await i18n.changeLanguage('en')
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  session.end()
  useAuthStore.setState({ status: 'anonymous', user: null, permissions: new Set() })
})
afterAll(() => server.close())

const fill = async (email: string, password: string) => {
  const user = userEvent.setup()
  await user.type(document.querySelector('input[type="email"]') as HTMLInputElement, email)
  await user.type(document.querySelector('input[autocomplete="current-password"]') as HTMLInputElement, password)
  await user.click(screen.getByRole('button', { name: i18n.t('auth:login.submit') }))
}

describe('login page', () => {
  it('shows validation errors without calling the API', async () => {
    renderLogin()
    await fill('not-an-email', 'x')
    expect(await screen.findByText(i18n.t('validation:email'))).toBeInTheDocument()
  })

  it('signs in, loads the profile and follows the redirect', async () => {
    let body: unknown
    server.use(
      mswHttp.post(`${API}/api/auth/login`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(tokens('login'))
      }),
      mswHttp.get(`${API}/api/auth/me`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer access-login' ? HttpResponse.json(me) : new HttpResponse(null, { status: 401 }),
      ),
    )
    renderLogin()
    await fill('admin@company.sa', 'Valid-Passw0rd')
    expect(await screen.findByText('projects page')).toBeInTheDocument()
    expect(body).toEqual({ email: 'admin@company.sa', password: 'Valid-Passw0rd' })
    expect(useAuthStore.getState().status).toBe('authenticated')
    expect(useAuthStore.getState().permissions.has('Dashboard.View')).toBe(true)
    expect(window.localStorage.getItem('cms.session')).not.toContain('access-login')
  })

  it('shows a generic message for wrong credentials', async () => {
    server.use(mswHttp.post(`${API}/api/auth/login`, () => HttpResponse.json({ title: 'Unauthorized', status: 401 }, { status: 401 })))
    renderLogin()
    await fill('admin@company.sa', 'wrong-password')
    expect(await screen.findByText(i18n.t('auth:invalidCredentials'))).toBeInTheDocument()
    await waitFor(() => expect(useAuthStore.getState().status).toBe('anonymous'))
  })
})
