import type { AttendanceStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  departmentName: string | null
  workDate: string
  checkInAt: string
  checkOutAt: string | null
  workedMinutes: number
  totalHours: number
  lateMinutes: number
  earlyDepartureMinutes: number
  status: AttendanceStatus
  notes: string | null
}

export interface AttendanceSummary {
  employeeId: string | null
  from: string
  to: string
  expectedWorkingDays: number
  daysPresent: number
  lateArrivals: number
  earlyDepartures: number
  openSessions: number
  totalHours: number
  averageHoursPerDay: number
  approvedLeaveDays: number
}

export interface DailyAttendanceReport {
  date: string
  activeEmployees: number
  present: number
  late: number
  earlyDepartures: number
  notCheckedIn: number
  onLeave: number
  records: AttendanceRecord[]
}

export interface MonthlyAttendanceRow {
  employeeId: string
  employeeName: string
  departmentName: string | null
  daysPresent: number
  lateArrivals: number
  earlyDepartures: number
  totalHours: number
  approvedLeaveDays: number
}

export interface MonthlyAttendanceReport {
  year: number
  month: number
  workingDays: number
  rows: MonthlyAttendanceRow[]
}

export interface AttendanceQuery extends PageRequest {
  employeeId?: string
  departmentId?: string
  from?: string
  to?: string
  status?: AttendanceStatus
}

export interface CorrectAttendanceRequest {
  checkInAt: string
  checkOutAt: string | null
  reason: string
}
