import { http } from '@/shared/services/http'
import type { PageRequest, PagedResult, DateRangeFilter } from '@/shared/types/api'
import type { EmployeeDetails, EmployeeListItem, EmployeeProject, EmployeeQuery, EmployeeWorkHistoryItem, EmployeeWorkload, EmployeeWriteRequest } from '@/features/employees/types'
import type { TaskListItem, TaskQuery } from '@/features/tasks/types'
import type { ActivityLog } from '@/features/activity-logs/types'
import type { AttendanceSummary } from '@/features/attendance/types'
import type { TimeSummary, TimesheetPeriod } from '@/features/time-tracking/types'

const base = '/api/employees'

export const employeesService = {
  list: (query: EmployeeQuery, signal?: AbortSignal) => http.get<PagedResult<EmployeeListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<EmployeeDetails>(`${base}/${id}`, undefined, signal),
  create: (request: EmployeeWriteRequest) => http.post<EmployeeDetails>(base, request),
  update: (id: string, request: EmployeeWriteRequest) => http.put<EmployeeDetails>(`${base}/${id}`, request),
  activate: (id: string) => http.post(`${base}/${id}/activate`),
  deactivate: (id: string) => http.post(`${base}/${id}/deactivate`),
  setProfileImage: (id: string, fileId: string | null) => http.put(`${base}/${id}/profile-image`, { fileId }),
  projects: (id: string, signal?: AbortSignal) => http.get<EmployeeProject[]>(`${base}/${id}/projects`, undefined, signal),
  tasks: (id: string, query: TaskQuery, signal?: AbortSignal) => http.get<PagedResult<TaskListItem>>(`${base}/${id}/tasks`, { ...query }, signal),
  workload: (id: string, signal?: AbortSignal) => http.get<EmployeeWorkload>(`${base}/${id}/workload`, undefined, signal),
  workHistory: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<EmployeeWorkHistoryItem>>(`${base}/${id}/work-history`, { ...page }, signal),
  activity: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<ActivityLog>>(`${base}/${id}/activity`, { ...page }, signal),
  attendanceSummary: (id: string, range: DateRangeFilter, signal?: AbortSignal) => http.get<AttendanceSummary>(`${base}/${id}/attendance-summary`, { ...range }, signal),
  timeSummary: (id: string, period: TimesheetPeriod, date: string | undefined, signal?: AbortSignal) => http.get<TimeSummary>(`${base}/${id}/time-summary`, { period, date }, signal),
}
