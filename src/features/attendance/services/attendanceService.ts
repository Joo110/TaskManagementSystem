import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { AttendanceQuery, AttendanceRecord, CorrectAttendanceRequest, DailyAttendanceReport, MonthlyAttendanceReport } from '@/features/attendance/types'

const base = '/api/attendance'

export const attendanceService = {
  today: (signal?: AbortSignal) => http.getOptional<AttendanceRecord>(`${base}/today`, signal),
  checkIn: (notes: string | null) => http.post<AttendanceRecord>(`${base}/check-in`, { notes }),
  checkOut: (notes: string | null) => http.post<AttendanceRecord>(`${base}/check-out`, { notes }),
  list: (query: AttendanceQuery, signal?: AbortSignal) => http.get<PagedResult<AttendanceRecord>>(base, { ...query }, signal),
  correct: (id: string, request: CorrectAttendanceRequest) => http.put<AttendanceRecord>(`${base}/${id}`, request),
  daily: (date: string, departmentId: string | undefined, signal?: AbortSignal) => http.get<DailyAttendanceReport>(`${base}/reports/daily`, { date, departmentId }, signal),
  monthly: (year: number, month: number, departmentId: string | undefined, signal?: AbortSignal) => http.get<MonthlyAttendanceReport>(`${base}/reports/monthly`, { year, month, departmentId }, signal),
}
