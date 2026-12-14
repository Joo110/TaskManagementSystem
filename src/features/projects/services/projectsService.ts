import { http } from '@/shared/services/http'
import type { DateRangeFilter, PageRequest, PagedResult } from '@/shared/types/api'
import type { ProjectStatus } from '@/shared/constants/enums'
import type { Milestone, ProjectDetails, ProjectFinancials, ProjectListItem, ProjectMember, ProjectQuery, ProjectTeam, SaveMilestoneRequest, SaveProjectRequest } from '@/features/projects/types'
import type { TaskListItem, TaskQuery } from '@/features/tasks/types'
import type { TimeSummary } from '@/features/time-tracking/types'
import type { ActivityLog } from '@/features/activity-logs/types'

const base = '/api/projects'

export const projectsService = {
  list: (query: ProjectQuery, signal?: AbortSignal) => http.get<PagedResult<ProjectListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<ProjectDetails>(`${base}/${id}`, undefined, signal),
  create: (request: SaveProjectRequest) => http.post<ProjectDetails>(base, request),
  update: (id: string, request: SaveProjectRequest) => http.put<ProjectDetails>(`${base}/${id}`, request),
  changeStatus: (id: string, status: ProjectStatus) => http.post<ProjectDetails>(`${base}/${id}/status`, { status }),
  archive: (id: string) => http.post(`${base}/${id}/archive`),
  restore: (id: string) => http.post(`${base}/${id}/restore`),
  remove: (id: string) => http.delete(`${base}/${id}`),
  setManager: (id: string, managerId: string) => http.put(`${base}/${id}/manager`, { managerId }),
  addMembers: (id: string, members: { employeeId: string; role: string | null }[]) => http.post<ProjectMember[]>(`${base}/${id}/members`, { members }),
  removeMember: (id: string, employeeId: string) => http.delete(`${base}/${id}/members/${employeeId}`),
  assignTeams: (id: string, teamIds: string[]) => http.post<ProjectTeam[]>(`${base}/${id}/teams`, { teamIds }),
  removeTeam: (id: string, teamId: string) => http.delete(`${base}/${id}/teams/${teamId}`),
  milestones: (id: string, signal?: AbortSignal) => http.get<Milestone[]>(`${base}/${id}/milestones`, undefined, signal),
  addMilestone: (id: string, request: SaveMilestoneRequest) => http.post<Milestone>(`${base}/${id}/milestones`, request),
  updateMilestone: (id: string, milestoneId: string, request: SaveMilestoneRequest) => http.put<Milestone>(`${base}/${id}/milestones/${milestoneId}`, request),
  completeMilestone: (id: string, milestoneId: string) => http.post<Milestone>(`${base}/${id}/milestones/${milestoneId}/complete`),
  reopenMilestone: (id: string, milestoneId: string) => http.post<Milestone>(`${base}/${id}/milestones/${milestoneId}/reopen`),
  deleteMilestone: (id: string, milestoneId: string) => http.delete(`${base}/${id}/milestones/${milestoneId}`),
  tasks: (id: string, query: TaskQuery, signal?: AbortSignal) => http.get<PagedResult<TaskListItem>>(`${base}/${id}/tasks`, { ...query }, signal),
  overdueTasks: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<TaskListItem>>(`${base}/${id}/tasks/overdue`, { ...page }, signal),
  financials: (id: string, signal?: AbortSignal) => http.get<ProjectFinancials>(`${base}/${id}/financials`, undefined, signal),
  timeSummary: (id: string, range: DateRangeFilter, signal?: AbortSignal) => http.get<TimeSummary>(`${base}/${id}/time-summary`, { ...range }, signal),
  history: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<ActivityLog>>(`${base}/${id}/history`, { ...page }, signal),
  recalculateProgress: (id: string) => http.post<number>(`${base}/${id}/progress/recalculate`),
}
