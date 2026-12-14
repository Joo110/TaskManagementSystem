import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { LeaveType } from '@/shared/constants/enums'
import type { LeaveBalance, LeaveRequest, LeaveRequestQuery, SubmitLeaveRequest } from '@/features/leave-requests/types'

const base = '/api/leave-requests'

export const leaveRequestsService = {
  submit: (request: SubmitLeaveRequest) => http.post<LeaveRequest>(base, request),
  list: (query: LeaveRequestQuery, signal?: AbortSignal) => http.get<PagedResult<LeaveRequest>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<LeaveRequest>(`${base}/${id}`, undefined, signal),
  approve: (id: string, feedback: string | null) => http.post<LeaveRequest>(`${base}/${id}/approve`, { feedback }),
  reject: (id: string, feedback: string) => http.post<LeaveRequest>(`${base}/${id}/reject`, { feedback }),
  cancel: (id: string) => http.post<LeaveRequest>(`${base}/${id}/cancel`),
  balances: (employeeId: string, year: number, signal?: AbortSignal) => http.get<LeaveBalance[]>(`${base}/balances/${employeeId}`, { year }, signal),
  setBalance: (employeeId: string, year: number, type: LeaveType, entitledDays: number) => http.put<LeaveBalance>(`${base}/balances/${employeeId}`, { year, type, entitledDays }),
}
