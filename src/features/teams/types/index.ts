import type { Priority, ProjectStatus, WorkTaskStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'
import type { EmployeeWorkload } from '@/features/employees/types'

export interface Team {
  id: string
  name: string
  description: string | null
  departmentId: string
  departmentName: string
  leaderId: string | null
  leaderName: string | null
  isActive: boolean
  memberCount: number
  createdAt: string
  concurrencyStamp: string
}

export interface TeamWorkload {
  teamId: string
  teamName: string
  openTasks: number
  overdueTasks: number
  blockedTasks: number
  estimatedOpenHours: number
  members: EmployeeWorkload[]
}

export interface TeamProject {
  id: string
  name: string
  code: string
  status: ProjectStatus
  progressPercentage: number
}

export interface TeamTask {
  id: string
  key: string
  title: string
  projectId: string
  projectName: string
  status: WorkTaskStatus
  priority: Priority
  assigneeId: string | null
  assigneeName: string | null
  dueDate: string | null
}

export interface TeamAssignments {
  projects: TeamProject[]
  tasks: TeamTask[]
}

export interface TeamQuery extends PageRequest {
  departmentId?: string
  isActive?: boolean
}

export interface SaveTeamRequest {
  name: string
  description: string | null
  departmentId: string
  leaderId: string | null
  concurrencyStamp: string | null
}
