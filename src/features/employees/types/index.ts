import type { EmploymentStatus, EmploymentType, ProjectStatus, WorkTaskStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface EmployeeListItem {
  id: string
  employeeNumber: string
  fullName: string
  email: string
  jobTitle: string
  specialization: string | null
  departmentId: string | null
  departmentName: string | null
  teamId: string | null
  teamName: string | null
  managerId: string | null
  managerName: string | null
  employmentType: EmploymentType
  employmentStatus: EmploymentStatus
  isActive: boolean
  profileImageFileId: string | null
}

export interface EmployeeDetails extends EmployeeListItem {
  phone: string | null
  joiningDate: string
  deactivatedAt: string | null
  notes: string | null
  hasUserAccount: boolean
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
}

export interface EmployeeQuery extends PageRequest {
  departmentId?: string
  teamId?: string
  managerId?: string
  employmentStatus?: EmploymentStatus
  employmentType?: EmploymentType
  isActive?: boolean
  specialization?: string
}

export interface EmployeeWriteRequest {
  fullName: string
  email: string
  phone: string | null
  jobTitle: string
  specialization: string | null
  departmentId: string | null
  teamId: string | null
  managerId: string | null
  joiningDate: string
  employmentType: EmploymentType
  employmentStatus: EmploymentStatus
  notes: string | null
  concurrencyStamp?: string | null
}

export interface EmployeeProject {
  projectId: string
  name: string
  code: string
  status: ProjectStatus
  role: string | null
  isProjectManager: boolean
  joinedAt: string | null
}

export interface EmployeeWorkload {
  employeeId: string
  fullName: string
  openTasks: number
  toDoTasks: number
  inProgressTasks: number
  inReviewTasks: number
  testingTasks: number
  blockedTasks: number
  overdueTasks: number
  estimatedOpenHours: number
  loggedOpenHours: number
  activeProjects: number
}

export interface EmployeeWorkHistoryItem {
  taskId: string
  taskKey: string
  title: string
  projectId: string
  projectName: string
  status: WorkTaskStatus
  createdAt: string
  completedAt: string | null
  estimatedHours: number | null
  actualHours: number
}
