import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { ManualTimeEntryRequest, TimeEntry, TimeEntryQuery, Timesheet, TimesheetQuery } from '@/features/time-tracking/types'

const base = '/api/time'

export const timeTrackingService = {
  activeTimer: (signal?: AbortSignal) => http.getOptional<TimeEntry>(`${base}/timer`, signal),
  startTimer: (taskId: string, description: string | null) => http.post<TimeEntry>(`${base}/timer/start`, { taskId, description }),
  stopTimer: () => http.post<TimeEntry>(`${base}/timer/stop`),
  entries: (query: TimeEntryQuery, signal?: AbortSignal) => http.get<PagedResult<TimeEntry>>(`${base}/entries`, { ...query }, signal),
  createEntry: (request: ManualTimeEntryRequest) => http.post<TimeEntry>(`${base}/entries`, request),
  updateEntry: (id: string, request: ManualTimeEntryRequest) => http.put<TimeEntry>(`${base}/entries/${id}`, request),
  deleteEntry: (id: string) => http.delete(`${base}/entries/${id}`),
  weeklyTimesheet: (employeeId: string, weekStart: string, signal?: AbortSignal) => http.get<Timesheet>(`${base}/timesheets/weekly`, { employeeId, weekStart }, signal),
  timesheets: (query: TimesheetQuery, signal?: AbortSignal) => http.get<PagedResult<Timesheet>>(`${base}/timesheets`, { ...query }, signal),
  submitTimesheet: (weekStart: string) => http.post<Timesheet>(`${base}/timesheets/submit`, { weekStart }),
  approveTimesheet: (id: string, feedback: string | null) => http.post<Timesheet>(`${base}/timesheets/${id}/approve`, { feedback }),
  rejectTimesheet: (id: string, feedback: string | null) => http.post<Timesheet>(`${base}/timesheets/${id}/reject`, { feedback }),
}
