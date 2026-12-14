import { http } from '@/shared/services/http'
import type { PermissionGroup, Role, SaveRoleRequest } from '@/features/roles/types'

export const rolesService = {
  list: (signal?: AbortSignal) => http.get<Role[]>('/api/roles', undefined, signal),
  permissions: (signal?: AbortSignal) => http.get<PermissionGroup[]>('/api/roles/permissions', undefined, signal),
  get: (id: string, signal?: AbortSignal) => http.get<Role>(`/api/roles/${id}`, undefined, signal),
  create: (request: SaveRoleRequest) => http.post<Role>('/api/roles', request),
  update: (id: string, request: SaveRoleRequest) => http.put<Role>(`/api/roles/${id}`, request),
  setPermissions: (id: string, permissions: string[]) => http.put<Role>(`/api/roles/${id}/permissions`, { permissions }),
  remove: (id: string) => http.delete(`/api/roles/${id}`),
}
