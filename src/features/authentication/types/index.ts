import type { Guid } from '@/shared/types/api'
export type { AuthTokens } from '@/shared/services/session'

export interface CurrentUser {
  userId: Guid
  employeeId: Guid | null
  email: string
  fullName: string | null
  isActive: boolean
  roles: string[]
  permissions: string[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ResetPasswordRequest {
  email: string
  token: string
  newPassword: string
}
