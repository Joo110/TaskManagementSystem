import { useCallback } from 'react'
import { useAuthStore } from '@/features/authentication/store/authStore'
import type { Permission } from '@/shared/constants/permissions'

export const usePermissions = () => {
  const permissions = useAuthStore((state) => state.permissions)
  const can = useCallback((permission: Permission) => permissions.has(permission), [permissions])
  const canAny = useCallback((...required: Permission[]) => required.some((permission) => permissions.has(permission)), [permissions])
  const canAll = useCallback((...required: Permission[]) => required.every((permission) => permissions.has(permission)), [permissions])
  return { can, canAny, canAll, permissions }
}

export const useCan = (permission: Permission) => useAuthStore((state) => state.permissions.has(permission))

export const useCurrentUser = () => useAuthStore((state) => state.user)
