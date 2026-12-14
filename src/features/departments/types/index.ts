import type { Priority, ProjectStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface Department {
  id: string
  name: string
  description: string | null
  managerId: string | null
  managerName: string | null
  isActive: boolean
  employeeCount: number
  teamCount: number
  activeProjectCount: number
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
}

export interface DepartmentTeam {
  id: string
  name: string
  leaderId: string | null
  leaderName: string | null
  isActive: boolean
  memberCount: number
}

export interface DepartmentProject {
  id: string
  name: string
  code: string
  status: ProjectStatus
  priority: Priority
  progressPercentage: number
  expectedEndDate: string | null
}

export interface DepartmentPerformance {
  departmentId: string
  name: string
  activeEmployees: number
  activeProjects: number
  completedProjects: number
  openTasks: number
  completedTasksInPeriod: number
  overdueTasks: number
  onTimeCompletionRate: number
  loggedHoursInPeriod: number
  from: string
  to: string
}

export interface DepartmentQuery extends PageRequest {
  isActive?: boolean
}

export interface SaveDepartmentRequest {
  name: string
  description: string | null
  managerId: string | null
  concurrencyStamp: string | null
}
