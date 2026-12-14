import type { AssetStatus, AssetType, Priority, ProjectStatus, TicketCategory } from '@/shared/constants/enums'

export interface EmployeePerformanceRow {
  employeeId: string
  employeeName: string
  departmentName: string | null
  assignedTasks: number
  completedTasks: number
  completedOnTime: number
  onTimeRate: number
  overdueOpenTasks: number
  reviewRejections: number
  testingRejections: number
  loggedHours: number
  estimatedHoursOfCompleted: number
  actualHoursOfCompleted: number
}

export interface TaskCompletionRow {
  date: string
  created: number
  completed: number
}

export interface ProjectPerformanceRow {
  projectId: string
  code: string
  name: string
  status: ProjectStatus
  progressPercentage: number
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  estimatedHours: number
  loggedHours: number
  budget: number | null
  actualCost: number
  expectedEndDate: string | null
  isBehindSchedule: boolean
}

export interface TimeTrackingRow {
  employeeId: string
  employeeName: string
  departmentName: string | null
  entries: number
  totalHours: number
  manualHours: number
  timerHours: number
  distinctTasks: number
}

export interface DepartmentWorkloadRow {
  departmentId: string
  name: string
  activeEmployees: number
  openTasks: number
  estimatedOpenHours: number
  averageOpenTasksPerEmployee: number
  overdueTasks: number
}

export interface SupportTicketRow {
  category: TicketCategory
  priority: Priority
  created: number
  resolved: number
  open: number
  slaBreached: number
  averageResolutionHours: number | null
}

export interface AssetReportRow {
  type: AssetType
  status: AssetStatus
  count: number
  warrantyExpiringIn90Days: number
  totalPurchaseCost: number
}
