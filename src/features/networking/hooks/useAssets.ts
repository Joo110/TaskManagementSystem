import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { networkingService } from '@/features/networking/services/networkingService'
import type { AssetQuery, SaveAssetRequest, ScheduleMaintenanceRequest } from '@/features/networking/types'
import type { AssetStatus } from '@/shared/constants/enums'

export const assetKeys = {
  list: (query: AssetQuery) => ['assets', 'list', query] as const,
  detail: (id: string) => ['assets', 'detail', id] as const,
  sub: (id: string, part: string) => ['assets', 'detail', id, part] as const,
}

export const useAssetList = (query: AssetQuery, enabled = true) =>
  useQuery({ queryKey: assetKeys.list(query), queryFn: ({ signal }) => networkingService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useAsset = (id: string | undefined) => useQuery({ queryKey: assetKeys.detail(id ?? ''), queryFn: ({ signal }) => networkingService.get(id ?? '', signal), enabled: Boolean(id) })
export const useAssetMaintenance = (id: string, enabled = true) => useQuery({ queryKey: assetKeys.sub(id, 'maintenance'), queryFn: ({ signal }) => networkingService.maintenance(id, signal), enabled })
export const useAssetHistory = (id: string, enabled = true) => useQuery({ queryKey: assetKeys.sub(id, 'history'), queryFn: ({ signal }) => networkingService.history(id, signal), enabled })

export const useSaveAsset = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveAssetRequest) => (id ? networkingService.update(id, request) : networkingService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (asset) => {
      queryClient.setQueryData(assetKeys.detail(asset.id), asset)
      return queryClient.invalidateQueries({ queryKey: ['assets'] })
    },
  })
}

export const useAssetActions = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('assets')
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['assets'] })
  return {
    assign: useMutation({ mutationFn: ({ employeeId, departmentId, notes }: { employeeId: string | null; departmentId: string | null; notes: string | null }) => networkingService.assign(id, employeeId, departmentId, notes), meta: { successMessage: t('messages.assigned') }, onSuccess: invalidate }),
    status: useMutation({ mutationFn: ({ status, reason }: { status: AssetStatus; reason: string | null }) => networkingService.changeStatus(id, status, reason), meta: { successMessage: t('messages.statusChanged') }, onSuccess: invalidate }),
    setCredentials: useMutation({ mutationFn: (credentials: string | null) => networkingService.setCredentials(id, credentials), meta: { successMessage: t('messages.credentialsSaved') }, onSuccess: invalidate }),
    reveal: useMutation({ mutationFn: () => networkingService.revealCredentials(id), gcTime: 0 }),
    schedule: useMutation({ mutationFn: (request: ScheduleMaintenanceRequest) => networkingService.scheduleMaintenance(id, request), meta: { successMessage: t('messages.maintenanceScheduled') }, onSuccess: invalidate }),
    start: useMutation({ mutationFn: (maintenanceId: string) => networkingService.startMaintenance(id, maintenanceId), meta: { successMessage: t('messages.maintenanceStarted') }, onSuccess: invalidate }),
    complete: useMutation({ mutationFn: ({ maintenanceId, resolution, cost }: { maintenanceId: string; resolution: string; cost: number | null }) => networkingService.completeMaintenance(id, maintenanceId, resolution, cost), meta: { successMessage: t('messages.maintenanceCompleted') }, onSuccess: invalidate }),
    cancel: useMutation({ mutationFn: (maintenanceId: string) => networkingService.cancelMaintenance(id, maintenanceId), meta: { successMessage: t('messages.maintenanceCancelled') }, onSuccess: invalidate }),
  }
}
