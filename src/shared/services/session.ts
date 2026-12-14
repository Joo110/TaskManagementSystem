import axios from 'axios'
import { env } from '@/app/config/env'

export interface AuthTokens {
  accessToken: string
  accessTokenExpiresAt: string
  refreshToken: string
  refreshTokenExpiresAt: string
  tokenType: string
}

interface StoredSession {
  refreshToken: string
  refreshTokenExpiresAt: string
}

export type SessionEvent = 'started' | 'refreshed' | 'expired' | 'ended'
export type RefreshOutcome = 'ok' | 'invalid' | 'network'

const STORAGE_KEY = 'cms.session'
const LOCK_NAME = 'cms.session.refresh'
const EXPIRY_MARGIN_MS = 30_000

let accessToken: string | null = null
let accessTokenExpiresAt = 0
let inFlight: Promise<RefreshOutcome> | null = null
const listeners = new Set<(event: SessionEvent) => void>()

const emit = (event: SessionEvent) => listeners.forEach((listener) => listener(event))

const safeStorage = (kind: 'local' | 'session'): Storage | null => {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

const readStored = (): { session: StoredSession; persistent: boolean } | null => {
  for (const [kind, persistent] of [['local', true], ['session', false]] as const) {
    const raw = safeStorage(kind)?.getItem(STORAGE_KEY)
    if (!raw) continue
    try {
      const parsed = JSON.parse(raw) as StoredSession
      if (typeof parsed.refreshToken === 'string' && Date.parse(parsed.refreshTokenExpiresAt) > Date.now()) {
        return { session: parsed, persistent }
      }
    } catch {
      safeStorage(kind)?.removeItem(STORAGE_KEY)
    }
  }
  return null
}

const writeStored = (tokens: AuthTokens, persistent: boolean) => {
  const value = JSON.stringify({ refreshToken: tokens.refreshToken, refreshTokenExpiresAt: tokens.refreshTokenExpiresAt })
  safeStorage(persistent ? 'local' : 'session')?.setItem(STORAGE_KEY, value)
  safeStorage(persistent ? 'session' : 'local')?.removeItem(STORAGE_KEY)
}

const removeStored = () => {
  safeStorage('local')?.removeItem(STORAGE_KEY)
  safeStorage('session')?.removeItem(STORAGE_KEY)
}

const applyTokens = (tokens: AuthTokens, persistent: boolean) => {
  accessToken = tokens.accessToken
  accessTokenExpiresAt = Date.parse(tokens.accessTokenExpiresAt)
  writeStored(tokens, persistent)
}

const performRefresh = async (): Promise<RefreshOutcome> => {
  const stored = readStored()
  if (!stored) return 'invalid'
  try {
    const response = await axios.post<AuthTokens>(
      `${env.apiBaseUrl}/api/auth/refresh`,
      { refreshToken: stored.session.refreshToken },
      { timeout: env.apiTimeoutMs },
    )
    applyTokens(response.data, stored.persistent)
    emit('refreshed')
    return 'ok'
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.status < 500) {
      accessToken = null
      accessTokenExpiresAt = 0
      removeStored()
      emit('expired')
      return 'invalid'
    }
    return 'network'
  }
}

const withCrossTabLock = async (work: () => Promise<RefreshOutcome>): Promise<RefreshOutcome> => {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined
  if (!locks) return work()
  return await locks.request(LOCK_NAME, work)
}

export const session = {
  start(tokens: AuthTokens, persistent: boolean) {
    applyTokens(tokens, persistent)
    emit('started')
  },
  end() {
    accessToken = null
    accessTokenExpiresAt = 0
    removeStored()
    emit('ended')
  },
  hasStoredSession: () => readStored() !== null,
  getRefreshToken: () => readStored()?.session.refreshToken ?? null,
  getAccessToken: () => accessToken,
  isAccessTokenFresh: () => accessToken !== null && accessTokenExpiresAt - EXPIRY_MARGIN_MS > Date.now(),
  refresh(): Promise<RefreshOutcome> {
    inFlight ??= withCrossTabLock(performRefresh).finally(() => {
      inFlight = null
    })
    return inFlight
  },
  async getValidAccessToken(): Promise<string | null> {
    if (session.isAccessTokenFresh()) return accessToken
    if (!readStored()) return accessToken
    await session.refresh()
    return accessToken
  },
  subscribe(listener: (event: SessionEvent) => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue === null && accessToken !== null) {
      accessToken = null
      accessTokenExpiresAt = 0
      emit('ended')
    }
  })
}
