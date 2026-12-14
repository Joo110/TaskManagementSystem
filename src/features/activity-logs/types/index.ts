import type { PageRequest } from '@/shared/types/api'

export interface ActivityLog {
  id: string
  userId: string | null
  employeeId: string | null
  employeeName: string | null
  action: string
  entityType: string
  entityId: string | null
  description: string | null
  oldValues: string | null
  newValues: string | null
  occurredAt: string
  ipAddress: string | null
  correlationId: string | null
}

export interface ActivityLogQuery extends PageRequest {
  userId?: string
  employeeId?: string
  action?: string
  entityType?: string
  entityId?: string
  from?: string
  to?: string
  correlationId?: string
}
