import { http } from '@/shared/services/http'
import { session, type AuthTokens } from '@/shared/services/session'
import type { ChangePasswordRequest, CurrentUser, LoginRequest, ResetPasswordRequest } from '@/features/authentication/types'

export const authenticationService = {
  login: (request: LoginRequest) => http.post<AuthTokens>('/api/auth/login', request),
  me: (signal?: AbortSignal) => http.get<CurrentUser>('/api/auth/me', undefined, signal),
  logout: () => {
    const refreshToken = session.getRefreshToken()
    return refreshToken ? http.post('/api/auth/logout', { refreshToken }) : Promise.resolve()
  },
  logoutEverywhere: () => http.post('/api/auth/logout-all'),
  changePassword: (request: ChangePasswordRequest) => http.post('/api/auth/change-password', request),
  forgotPassword: (email: string) => http.post('/api/auth/forgot-password', { email }),
  resetPassword: (request: ResetPasswordRequest) => http.post('/api/auth/reset-password', request),
}
