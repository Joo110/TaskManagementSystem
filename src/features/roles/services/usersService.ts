import { http } from '@/shared/services/http'
import type { UserAccount } from '@/features/roles/types'

export const usersService = {
  byEmployee: (employeeId: string, signal?: AbortSignal) => http.get<UserAccount>(`/api/users/by-employee/${employeeId}`, undefined, signal),
  create: (employeeId: string, roles: string[], sendInvitation: boolean) => http.post<UserAccount>('/api/users', { employeeId, roles, sendInvitation }),
  assignRoles: (userId: string, roles: string[]) => http.put<UserAccount>(`/api/users/${userId}/roles`, { roles }),
  permissions: (userId: string, signal?: AbortSignal) => http.get<string[]>(`/api/users/${userId}/permissions`, undefined, signal),
  setStatus: (employeeId: string, isActive: boolean) => http.put(`/api/users/by-employee/${employeeId}/status`, { isActive }),
}
