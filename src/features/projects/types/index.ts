import type { Priority, ProjectStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface ProjectListItem {
  id: string
  name: string
  code: string
  clientId: string | null
  clientName: string | null
  managerId: string | null
  managerName: string | null
  departmentId: string | null
  departmentName: string | null
  status: ProjectStatus
  priority: Priority
  startDate: string
  expectedEndDate: string | null
  progressPercentage: number
  isArchived: boolean
  openTaskCount: number
  overdueTaskCount: number
}

export interface ProjectMember {
  employeeId: string
  fullName: string
  jobTitle: string
  role: string | null
  joinedAt: string
}

export interface ProjectTeam {
  teamId: string
  name: string
  departmentName: string
  assignedAt: string
}

export interface Milestone {
  id: string
  title: string
  description: string | null
  dueDate: string
  isCompleted: boolean
  completedAt: string | null
}

export interface ProjectTaskSummary {
  total: number
  toDo: number
  inProgress: number
  inReview: number
  testing: number
  completed: number
  blocked: number
  cancelled: number
  overdue: number
}

export interface ProjectDetails {
  id: string
  name: string
  code: string
  description: string | null
  clientId: string | null
  clientName: string | null
  managerId: string | null
  managerName: string | null
  departmentId: string | null
  departmentName: string | null
  startDate: string
  expectedEndDate: string | null
  actualEndDate: string | null
  status: ProjectStatus
  priority: Priority
  budget: number | null
  estimatedCost: number | null
  actualCost: number
  progressPercentage: number
  notes: string | null
  createdById: string
  createdByName: string
  isArchived: boolean
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
  members: ProjectMember[]
  teams: ProjectTeam[]
  milestones: Milestone[]
  tasks: ProjectTaskSummary
}

export interface ProjectFinancials {
  projectId: string
  budget: number | null
  estimatedCost: number | null
  actualCost: number
  remainingBudget: number | null
  budgetUtilizationPercentage: number | null
  estimatedHours: number
  loggedHours: number
  isOverBudget: boolean
}

export interface ProjectQuery extends PageRequest {
  status?: ProjectStatus
  priority?: Priority
  clientId?: string
  managerId?: string
  departmentId?: string
  teamId?: string
  memberId?: string
  includeArchived?: boolean
  startFrom?: string
  startTo?: string
  dueFrom?: string
  dueTo?: string
}

export interface SaveProjectRequest {
  name: string
  code: string
  description: string | null
  clientId: string | null
  managerId: string | null
  departmentId: string | null
  startDate: string
  expectedEndDate: string | null
  priority: Priority
  budget: number | null
  estimatedCost: number | null
  actualCost: number
  notes: string | null
  concurrencyStamp: string | null
}

export interface SaveMilestoneRequest {
  title: string
  description: string | null
  dueDate: string
}
