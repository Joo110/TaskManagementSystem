import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { AssetStatus } from '@/shared/constants/enums'
import type { AssetDetails, AssetHistory, AssetListItem, AssetQuery, MaintenanceRecord, SaveAssetRequest, ScheduleMaintenanceRequest } from '@/features/networking/types'

const base = '/api/assets'

export const networkingService = {
  list: (query: AssetQuery, signal?: AbortSignal) => http.get<PagedResult<AssetListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<AssetDetails>(`${base}/${id}`, undefined, signal),
  create: (request: SaveAssetRequest) => http.post<AssetDetails>(base, request),
  update: (id: string, request: SaveAssetRequest) => http.put<AssetDetails>(`${base}/${id}`, request),
  assign: (id: string, employeeId: string | null, departmentId: string | null, notes: string | null) => http.post<AssetDetails>(`${base}/${id}/assign`, { employeeId, departmentId, notes }),
  changeStatus: (id: string, status: AssetStatus, reason: string | null) => http.post<AssetDetails>(`${base}/${id}/status`, { status, reason }),
  setCredentials: (id: string, credentials: string | null) => http.put(`${base}/${id}/credentials`, { credentials }),
  revealCredentials: (id: string) => http.post<{ credentials: string }>(`${base}/${id}/credentials/reveal`),
  maintenance: (id: string, signal?: AbortSignal) => http.get<MaintenanceRecord[]>(`${base}/${id}/maintenance`, undefined, signal),
  scheduleMaintenance: (id: string, request: ScheduleMaintenanceRequest) => http.post<MaintenanceRecord>(`${base}/${id}/maintenance`, request),
  startMaintenance: (id: string, maintenanceId: string) => http.post<MaintenanceRecord>(`${base}/${id}/maintenance/${maintenanceId}/start`),
  completeMaintenance: (id: string, maintenanceId: string, resolution: string, cost: number | null) => http.post<MaintenanceRecord>(`${base}/${id}/maintenance/${maintenanceId}/complete`, { resolution, cost }),
  cancelMaintenance: (id: string, maintenanceId: string) => http.post<MaintenanceRecord>(`${base}/${id}/maintenance/${maintenanceId}/cancel`),
  history: (id: string, signal?: AbortSignal) => http.get<AssetHistory[]>(`${base}/${id}/history`, undefined, signal),
}
