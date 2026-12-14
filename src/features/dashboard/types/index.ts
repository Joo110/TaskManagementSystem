import type { Priority, ProjectStatus, WorkTaskStatus } from '@/shared/constants/enums'

export interface DashboardFilter {
  from?: string
  to?: string
  departmentId?: string
  teamId?: string
  projectId?: string
  employeeId?: string
}

export interface DashboardOverview {
  from: string
  to: string
  employees: { total: number; active: number }
  projects: { total: number; planning: number; active: number; onHold: number; completed: number; cancelled: number }
  tasks: { total: number; toDo: number; inProgress: number; inReview: number; testing: number; completed: number; blocked: number; cancelled: number; overdue: number; pendingReview: number; pendingTesting: number; completedInPeriod: number; createdInPeriod: number }
  attendance: { date: string; activeEmployees: number; checkedIn: number; late: number; onLeave: number } | null
  support: { open: number; unassigned: number; slaBreached: number; createdInPeriod: number; resolvedInPeriod: number; averageResolutionHours: number | null } | null
}

export interface ProjectProgressItem {
  projectId: string
  code: string
  name: string
  status: ProjectStatus
  progressPercentage: number
  expectedEndDate: string | null
  openTasks: number
  overdueTasks: number
  isBehindSchedule: boolean
}

export interface DepartmentPerformanceItem {
  departmentId: string
  name: string
  activeEmployees: number
  openTasks: number
  overdueTasks: number
  completedInPeriod: number
  onTimeRate: number
}

export interface UpcomingDeadline {
  taskId: string
  key: string
  title: string
  projectId: string
  projectName: string
  assigneeId: string | null
  assigneeName: string | null
  dueDate: string
  status: WorkTaskStatus
  priority: Priority
}
