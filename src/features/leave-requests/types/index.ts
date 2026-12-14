import type { LeaveStatus, LeaveType } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  type: LeaveType
  startDate: string
  endDate: string
  workingDays: number
  reason: string
  status: LeaveStatus
  reviewerId: string | null
  reviewerName: string | null
  reviewedAt: string | null
  managerFeedback: string | null
  createdAt: string
}

export interface LeaveBalance {
  employeeId: string
  year: number
  type: LeaveType
  entitledDays: number
  usedDays: number
  remainingDays: number
  pendingDays: number
}

export interface LeaveRequestQuery extends PageRequest {
  employeeId?: string
  status?: LeaveStatus
  type?: LeaveType
  from?: string
  to?: string
  pendingMyApproval?: boolean
}

export interface SubmitLeaveRequest {
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
}
