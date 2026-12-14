import type { TimeEntrySource, TimesheetPeriod, TimesheetStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface TimeEntry {
  id: string
  employeeId: string
  employeeName: string
  taskId: string
  taskKey: string
  taskTitle: string
  projectId: string
  projectName: string
  startedAt: string
  endedAt: string | null
  durationMinutes: number
  source: TimeEntrySource
  description: string | null
  timesheetId: string | null
  isRunning: boolean
}

export interface TimeSummaryRow {
  key: string
  name: string
  totalMinutes: number
  totalHours: number
  entryCount: number
}

export interface TimeSummaryDay {
  date: string
  totalMinutes: number
}

export interface TimeSummary {
  from: string
  to: string
  totalMinutes: number
  totalHours: number
  byProject: TimeSummaryRow[]
  byTask: TimeSummaryRow[]
  byDay: TimeSummaryDay[]
}

export interface Timesheet {
  id: string
  employeeId: string
  employeeName: string
  periodStart: string
  periodEnd: string
  status: TimesheetStatus
  totalMinutes: number
  totalHours: number
  submittedAt: string | null
  reviewedById: string | null
  reviewedByName: string | null
  reviewedAt: string | null
  reviewerFeedback: string | null
  days: TimeSummaryDay[]
}

export interface ManualTimeEntryRequest {
  taskId: string
  startedAt: string
  endedAt: string
  description: string | null
}

export interface TimeEntryQuery extends PageRequest {
  employeeId?: string
  taskId?: string
  projectId?: string
  from?: string
  to?: string
  source?: TimeEntrySource
}

export interface TimesheetQuery extends PageRequest {
  employeeId?: string
  status?: TimesheetStatus
  from?: string
  to?: string
}

export type { TimesheetPeriod }
