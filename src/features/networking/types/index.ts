import type { AssetHistoryAction, AssetStatus, AssetType, MaintenanceStatus, MaintenanceType } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface AssetListItem {
  id: string
  name: string
  type: AssetType
  serialNumber: string | null
  manufacturer: string | null
  model: string | null
  ipAddress: string | null
  location: string | null
  assignedEmployeeId: string | null
  assignedEmployeeName: string | null
  departmentId: string | null
  departmentName: string | null
  status: AssetStatus
  warrantyExpiresOn: string | null
  isWarrantyActive: boolean
}

export interface AssetDetails extends AssetListItem {
  macAddress: string | null
  purchaseDate: string | null
  purchaseCost: number | null
  notes: string | null
  hasStoredCredentials: boolean
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
}

export interface MaintenanceRecord {
  id: string
  type: MaintenanceType
  description: string
  scheduledAt: string
  startedAt: string | null
  completedAt: string | null
  performedById: string | null
  performedByName: string | null
  vendor: string | null
  cost: number | null
  resolution: string | null
  status: MaintenanceStatus
}

export interface AssetHistory {
  id: string
  action: AssetHistoryAction
  actorId: string | null
  details: string | null
  fromEmployeeId: string | null
  toEmployeeId: string | null
  occurredAt: string
}

export interface AssetQuery extends PageRequest {
  type?: AssetType
  status?: AssetStatus
  assignedEmployeeId?: string
  departmentId?: string
  location?: string
  warrantyExpiringWithin90Days?: boolean
}

export interface SaveAssetRequest {
  name: string
  type: AssetType
  serialNumber: string | null
  manufacturer: string | null
  model: string | null
  ipAddress: string | null
  macAddress: string | null
  location: string | null
  purchaseDate: string | null
  warrantyExpiresOn: string | null
  purchaseCost: number | null
  notes: string | null
  concurrencyStamp: string | null
}

export interface ScheduleMaintenanceRequest {
  type: MaintenanceType
  description: string
  scheduledAt: string
  performedById: string | null
  vendor: string | null
}
