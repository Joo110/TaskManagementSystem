import { http as mswHttp, HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { API, server, tokens } from '@/test/server'
import { session } from '@/shared/services/session'
import { http } from '@/shared/services/http'

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => {
  server.resetHandlers()
  session.end()
})
afterAll(() => server.close())

describe('session storage', () => {
  it('keeps the access token in memory and only the refresh token in storage', () => {
    session.start(tokens('a'), true)
    const stored = window.localStorage.getItem('cms.session') ?? ''
    expect(stored).toContain('refresh-a')
    expect(stored).not.toContain('access-a')
    expect(window.sessionStorage.getItem('cms.session')).toBeNull()
    expect(session.getAccessToken()).toBe('access-a')
  })

  it('uses session storage when remember me is off', () => {
    session.start(tokens('b'), false)
    expect(window.sessionStorage.getItem('cms.session')).toContain('refresh-b')
    expect(window.localStorage.getItem('cms.session')).toBeNull()
  })

  it('clears every trace of the session on end', () => {
    session.start(tokens('c'), true)
    session.end()
    expect(window.localStorage.getItem('cms.session')).toBeNull()
    expect(session.getAccessToken()).toBeNull()
    expect(session.hasStoredSession()).toBe(false)
  })

  it('ignores an expired stored refresh token', () => {
    window.localStorage.setItem('cms.session', JSON.stringify({ refreshToken: 'old', refreshTokenExpiresAt: '2000-01-01T00:00:00Z' }))
    expect(session.hasStoredSession()).toBe(false)
  })
})

describe('refresh', () => {
  it('rotates tokens and shares a single in-flight request', async () => {
    let calls = 0
    server.use(
      mswHttp.post(`${API}/api/auth/refresh`, async ({ request }) => {
        calls += 1
        const body = (await request.json()) as { refreshToken: string }
        expect(body.refreshToken).toBe('refresh-a')
        return HttpResponse.json(tokens('rotated'))
      }),
    )
    session.start(tokens('a'), true)
    const [first, second] = await Promise.all([session.refresh(), session.refresh()])
    expect(first).toBe('ok')
    expect(second).toBe('ok')
    expect(calls).toBe(1)
    expect(session.getAccessToken()).toBe('access-rotated')
    expect(session.getRefreshToken()).toBe('refresh-rotated')
  })

  it('drops the session when the server rejects the refresh token', async () => {
    server.use(mswHttp.post(`${API}/api/auth/refresh`, () => HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })))
    const events: string[] = []
    const unsubscribe = session.subscribe((event) => events.push(event))
    session.start(tokens('a'), true)
    expect(await session.refresh()).toBe('invalid')
    expect(session.hasStoredSession()).toBe(false)
    expect(events).toContain('expired')
    unsubscribe()
  })

  it('keeps the session on a server outage', async () => {
    server.use(mswHttp.post(`${API}/api/auth/refresh`, () => new HttpResponse(null, { status: 503 })))
    session.start(tokens('a'), true)
    expect(await session.refresh()).toBe('network')
    expect(session.hasStoredSession()).toBe(true)
  })
})

describe('http client', () => {
  it('attaches the bearer token and retries once after a 401', async () => {
    const seen: (string | null)[] = []
    server.use(
      mswHttp.get(`${API}/api/projects`, ({ request }) => {
        const header = request.headers.get('Authorization')
        seen.push(header)
        return header === 'Bearer access-new' ? HttpResponse.json({ ok: true }) : HttpResponse.json({ title: 'Unauthorized' }, { status: 401 })
      }),
      mswHttp.post(`${API}/api/auth/refresh`, () => HttpResponse.json(tokens('new'))),
    )
    session.start(tokens('old'), true)
    await expect(http.get<{ ok: boolean }>('/api/projects')).resolves.toEqual({ ok: true })
    expect(seen).toEqual(['Bearer access-old', 'Bearer access-new'])
  })

  it('maps problem details into a typed error with camelCase field names', async () => {
    server.use(
      mswHttp.post(`${API}/api/clients`, () =>
        HttpResponse.json(
          { title: 'Validation failed', status: 400, code: 'validation_failed', correlationId: 'c-1', errors: { CompanyName: ['Required'], 'Contacts.Email': ['Invalid'] } },
          { status: 400 },
        ),
      ),
    )
    session.start(tokens('a'), true)
    await expect(http.post('/api/clients', {})).rejects.toMatchObject({
      kind: 'validation',
      status: 400,
      code: 'validation_failed',
      correlationId: 'c-1',
      fieldErrors: { companyName: ['Required'], 'contacts.email': ['Invalid'] },
    })
  })

  it('reports a network failure as a network error', async () => {
    server.use(mswHttp.get(`${API}/api/teams`, () => HttpResponse.error()))
    session.start(tokens('a'), true)
    await expect(http.get('/api/teams')).rejects.toMatchObject({ kind: 'network' })
  })
})
