import { http } from '@/shared/services/http'
import type { PageRequest, PagedResult } from '@/shared/types/api'
import type { WorkTaskStatus } from '@/shared/constants/enums'
import type { CreateTaskRequest, TaskComment, TaskDetails, TaskHistory, TaskListItem, TaskQuery, UpdateTaskRequest } from '@/features/tasks/types'
import type { TimeSummary } from '@/features/time-tracking/types'

const base = '/api/tasks'

export type WorkflowCommand =
  | { action: 'start' }
  | { action: 'move-to-todo' }
  | { action: 'submit-review'; notes: string | null }
  | { action: 'approve-review'; feedback: string | null }
  | { action: 'reject-review'; feedback: string; returnTo: WorkTaskStatus }
  | { action: 'approve-testing'; feedback: string | null; completeTask: boolean }
  | { action: 'reject-testing'; feedback: string; returnTo: WorkTaskStatus }
  | { action: 'complete' }
  | { action: 'block'; reason: string }
  | { action: 'unblock' }
  | { action: 'cancel'; reason: string }
  | { action: 'reopen' }

const bodyFor = (command: WorkflowCommand): unknown => {
  switch (command.action) {
    case 'submit-review':
      return { notes: command.notes }
    case 'approve-review':
      return { feedback: command.feedback }
    case 'reject-review':
    case 'reject-testing':
      return { feedback: command.feedback, returnTo: command.returnTo }
    case 'approve-testing':
      return { feedback: command.feedback, completeTask: command.completeTask }
    case 'block':
    case 'cancel':
      return { reason: command.reason }
    default:
      return undefined
  }
}

export const tasksService = {
  list: (query: TaskQuery, signal?: AbortSignal) => http.get<PagedResult<TaskListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<TaskDetails>(`${base}/${id}`, undefined, signal),
  byKey: (key: string, signal?: AbortSignal) => http.get<TaskDetails>(`${base}/by-key/${encodeURIComponent(key)}`, undefined, signal),
  create: (request: CreateTaskRequest) => http.post<TaskDetails>(base, request),
  update: (id: string, request: UpdateTaskRequest) => http.put<TaskDetails>(`${base}/${id}`, request),
  archive: (id: string) => http.post(`${base}/${id}/archive`),
  assign: (id: string, assigneeId: string | null) => http.post<TaskDetails>(`${base}/${id}/assign`, { assigneeId }),
  assignTeam: (id: string, teamId: string | null) => http.post<TaskDetails>(`${base}/${id}/assign-team`, { teamId }),
  addDependency: (id: string, dependsOnTaskId: string) => http.post(`${base}/${id}/dependencies`, { dependsOnTaskId }),
  removeDependency: (id: string, dependsOnTaskId: string) => http.delete(`${base}/${id}/dependencies/${dependsOnTaskId}`),
  workflow: (id: string, command: WorkflowCommand) => http.post<TaskDetails>(`${base}/${id}/${command.action}`, bodyFor(command)),
  history: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<TaskHistory>>(`${base}/${id}/history`, { ...page }, signal),
  comments: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<TaskComment>>(`${base}/${id}/comments`, { ...page }, signal),
  addComment: (id: string, content: string, mentionedEmployeeIds: string[]) => http.post<TaskComment>(`${base}/${id}/comments`, { content, mentionedEmployeeIds }),
  updateComment: (id: string, commentId: string, content: string) => http.put<TaskComment>(`${base}/${id}/comments/${commentId}`, { content }),
  deleteComment: (id: string, commentId: string) => http.delete(`${base}/${id}/comments/${commentId}`),
  timeSummary: (id: string, signal?: AbortSignal) => http.get<TimeSummary>(`${base}/${id}/time-summary`, undefined, signal),
}
