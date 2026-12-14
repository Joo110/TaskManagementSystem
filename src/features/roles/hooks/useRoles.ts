import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { rolesService } from '@/features/roles/services/rolesService'
import { usersService } from '@/features/roles/services/usersService'
import { useAuthStore } from '@/features/authentication/store/authStore'
import type { SaveRoleRequest } from '@/features/roles/types'

export const roleKeys = {
  all: ['roles'] as const,
  list: ['roles', 'list'] as const,
  detail: (id: string) => ['roles', 'detail', id] as const,
  catalog: ['roles', 'catalog'] as const,
  account: (employeeId: string) => ['user-accounts', employeeId] as const,
  userPermissions: (userId: string) => ['user-permissions', userId] as const,
}

export const useRoleList = (enabled = true) => useQuery({ queryKey: roleKeys.list, queryFn: ({ signal }) => rolesService.list(signal), enabled })
export const useRole = (id: string | undefined) => useQuery({ queryKey: roleKeys.detail(id ?? ''), queryFn: ({ signal }) => rolesService.get(id ?? '', signal), enabled: Boolean(id) })
export const usePermissionCatalog = () => useQuery({ queryKey: roleKeys.catalog, queryFn: ({ signal }) => rolesService.permissions(signal), staleTime: 10 * 60_000 })

export const useSaveRole = (id?: string) => {
  const queryClient = useQueryClient()
  const reloadUser = useAuthStore((state) => state.reloadUser)
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveRoleRequest) => (id ? rolesService.update(id, request) : rolesService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created') },
    onSuccess: async (role) => {
      queryClient.setQueryData(roleKeys.detail(role.id), role)
      await queryClient.invalidateQueries({ queryKey: roleKeys.list })
      await reloadUser().catch(() => undefined)
    },
  })
}

export const useDeleteRole = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (id: string) => rolesService.remove(id),
    meta: { successMessage: t('forms.deleted') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: roleKeys.all }),
  })
}

export const useUserAccount = (employeeId: string, enabled: boolean) =>
  useQuery({ queryKey: roleKeys.account(employeeId), queryFn: ({ signal }) => usersService.byEmployee(employeeId, signal), enabled, meta: { silent: true } })

export const useUserPermissions = (userId: string | undefined, enabled: boolean) =>
  useQuery({ queryKey: roleKeys.userPermissions(userId ?? ''), queryFn: ({ signal }) => usersService.permissions(userId ?? '', signal), enabled: enabled && Boolean(userId) })
