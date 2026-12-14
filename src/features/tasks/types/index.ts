import type { Priority, PullRequestState, ReviewDecision, ReviewStage, TaskHistoryAction, WorkTaskStatus } from '@/shared/constants/enums'
import type { LookupDto, PageRequest } from '@/shared/types/api'

export interface TaskListItem {
  id: string
  key: string
  title: string
  projectId: string
  projectCode: string
  projectName: string
  parentTaskId: string | null
  assigneeId: string | null
  assigneeName: string | null
  teamId: string | null
  teamName: string | null
  priority: Priority
  status: WorkTaskStatus
  startDate: string | null
  dueDate: string | null
  estimatedHours: number | null
  actualHours: number
  completionPercentage: number
  isOverdue: boolean
  subtaskCount: number
  isArchived: boolean
  createdAt: string
  updatedAt: string | null
}

export interface TaskReference {
  id: string
  key: string
  title: string
  status: WorkTaskStatus
}

export interface TaskReview {
  id: string
  stage: ReviewStage
  decision: ReviewDecision
  reviewerId: string
  reviewerName: string
  feedback: string | null
  decidedAt: string
}

export interface LinkedCommit {
  id: string
  sha: string
  message: string
  authorName: string
  branch: string | null
  committedAt: string
  url: string | null
  repositoryName: string
}

export interface LinkedPullRequest {
  id: string
  number: number
  title: string
  state: PullRequestState
  sourceBranch: string
  targetBranch: string
  url: string | null
  repositoryName: string
  mergedAt: string | null
}

export type TaskAction =
  | 'start' | 'submit-review' | 'move-to-todo' | 'approve-review' | 'reject-review' | 'approve-testing' | 'reject-testing'
  | 'complete' | 'unblock' | 'block' | 'reopen' | 'cancel' | 'update' | 'assign'

export interface TaskDetails {
  id: string
  key: string
  title: string
  description: string | null
  projectId: string
  projectCode: string
  projectName: string
  parentTaskId: string | null
  parentTaskKey: string | null
  createdById: string
  createdByName: string
  assigneeId: string | null
  assigneeName: string | null
  teamId: string | null
  teamName: string | null
  priority: Priority
  status: WorkTaskStatus
  statusBeforeBlock: WorkTaskStatus | null
  blockReason: string | null
  startDate: string | null
  dueDate: string | null
  estimatedHours: number | null
  actualHours: number
  completionPercentage: number
  completedAt: string | null
  testingApprovedAt: string | null
  isOverdue: boolean
  isArchived: boolean
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
  subtasks: TaskListItem[]
  dependsOn: TaskReference[]
  blocks: TaskReference[]
  reviews: TaskReview[]
  commits: LinkedCommit[]
  pullRequests: LinkedPullRequest[]
  allowedActions: TaskAction[]
}

export interface TaskHistory {
  id: string
  action: TaskHistoryAction
  actorId: string | null
  actorName: string | null
  details: string | null
  oldValue: string | null
  newValue: string | null
  occurredAt: string
}

export interface TaskComment {
  id: string
  authorId: string
  authorName: string
  content: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string | null
  mentions: LookupDto[]
}

export interface TaskQuery extends PageRequest {
  projectId?: string
  assigneeId?: string
  teamId?: string
  departmentId?: string
  parentTaskId?: string
  statuses?: WorkTaskStatus[]
  priority?: Priority
  topLevelOnly?: boolean
  overdue?: boolean
  assignedToMe?: boolean
  pendingMyReview?: boolean
  pendingTesting?: boolean
  includeArchived?: boolean
  dueFrom?: string
  dueTo?: string
}

export interface CreateTaskRequest {
  projectId: string
  parentTaskId: string | null
  title: string
  description: string | null
  assigneeId: string | null
  teamId: string | null
  priority: Priority
  startDate: string | null
  dueDate: string | null
  estimatedHours: number | null
  dependsOnTaskIds: string[] | null
}

export interface UpdateTaskRequest {
  title: string
  description: string | null
  priority: Priority
  startDate: string | null
  dueDate: string | null
  estimatedHours: number | null
  completionPercentage: number | null
  concurrencyStamp: string | null
}
