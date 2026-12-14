import type { Priority, TicketCategory, TicketHistoryAction, TicketStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface TicketListItem {
  id: string
  ticketNumber: string
  title: string
  category: TicketCategory
  priority: Priority
  status: TicketStatus
  createdById: string
  createdByName: string
  assignedTechnicianId: string | null
  assignedTechnicianName: string | null
  departmentId: string | null
  departmentName: string | null
  createdAt: string
  responseDueAt: string
  resolutionDueAt: string
  resolvedAt: string | null
  isSlaBreached: boolean
}

export interface TicketDetails extends TicketListItem {
  description: string
  relatedEmployeeId: string | null
  relatedEmployeeName: string | null
  relatedAssetId: string | null
  relatedAssetName: string | null
  updatedAt: string | null
  firstRespondedAt: string | null
  closedAt: string | null
  resolutionMinutes: number | null
  resolutionNotes: string | null
  concurrencyStamp: string
}

export interface TicketComment {
  id: string
  authorId: string
  authorName: string
  content: string
  isInternal: boolean
  createdAt: string
}

export interface TicketHistory {
  id: string
  action: TicketHistoryAction
  actorId: string | null
  actorName: string | null
  details: string | null
  oldValue: string | null
  newValue: string | null
  occurredAt: string
}

export interface TicketQuery extends PageRequest {
  status?: TicketStatus
  category?: TicketCategory
  priority?: Priority
  assignedTechnicianId?: string
  departmentId?: string
  isSlaBreached?: boolean
  onlyMine?: boolean
  onlyOpen?: boolean
  createdFrom?: string
  createdTo?: string
}

export interface CreateTicketRequest {
  title: string
  description: string
  category: TicketCategory
  priority: Priority
  departmentId: string | null
  relatedEmployeeId: string | null
  relatedAssetId: string | null
}

export interface UpdateTicketRequest {
  title: string
  description: string
  category: TicketCategory
  departmentId: string | null
  relatedEmployeeId: string | null
  relatedAssetId: string | null
  concurrencyStamp: string | null
}
