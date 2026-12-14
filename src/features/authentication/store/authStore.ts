import { create } from 'zustand'
import { session } from '@/shared/services/session'
import { queryClient } from '@/shared/services/queryClient'
import { authenticationService } from '@/features/authentication/services/authenticationService'
import type { CurrentUser, LoginRequest } from '@/features/authentication/types'

export type AuthStatus = 'initializing' | 'authenticated' | 'anonymous'
export type SignOutReason = 'expired' | 'manual' | null

interface AuthState {
  status: AuthStatus
  user: CurrentUser | null
  permissions: ReadonlySet<string>
  signOutReason: SignOutReason
  initialize: () => Promise<void>
  login: (request: LoginRequest, remember: boolean) => Promise<void>
  reloadUser: () => Promise<void>
  logout: () => Promise<void>
  logoutEverywhere: () => Promise<void>
}

const emptyPermissions: ReadonlySet<string> = new Set()

let initializing: Promise<void> | null = null

export const useAuthStore = create<AuthState>((set, get) => {
  const signedOut = (reason: SignOutReason) => {
    queryClient.clear()
    set({ status: 'anonymous', user: null, permissions: emptyPermissions, signOutReason: reason })
  }

  const loadUser = async () => {
    const user = await authenticationService.me()
    set({ status: 'authenticated', user, permissions: new Set(user.permissions), signOutReason: null })
  }

  session.subscribe((event) => {
    if (event === 'expired' && get().status === 'authenticated') signedOut('expired')
    if (event === 'ended' && get().status === 'authenticated') signedOut('manual')
  })

  return {
    status: 'initializing',
    user: null,
    permissions: emptyPermissions,
    signOutReason: null,
    initialize: () => {
      initializing ??= (async () => {
        if (!session.hasStoredSession()) {
          set({ status: 'anonymous' })
          return
        }
        try {
          const outcome = await session.refresh()
          if (outcome !== 'ok') {
            set({ status: 'anonymous', signOutReason: outcome === 'invalid' ? 'expired' : null })
            return
          }
          await loadUser()
        } catch {
          set({ status: 'anonymous' })
        }
      })().finally(() => {
        initializing = null
      })
      return initializing
    },
    login: async (request, remember) => {
      const tokens = await authenticationService.login(request)
      session.start(tokens, remember)
      try {
        await loadUser()
      } catch (error) {
        session.end()
        throw error
      }
    },
    reloadUser: loadUser,
    logout: async () => {
      try {
        await authenticationService.logout()
      } catch {
        set({ signOutReason: 'manual' })
      } finally {
        session.end()
        signedOut('manual')
      }
    },
    logoutEverywhere: async () => {
      await authenticationService.logoutEverywhere()
      session.end()
      signedOut('manual')
    },
  }
})
