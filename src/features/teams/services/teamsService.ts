import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { SaveTeamRequest, Team, TeamAssignments, TeamQuery, TeamWorkload } from '@/features/teams/types'
import type { EmployeeListItem } from '@/features/employees/types'

const base = '/api/teams'

export const teamsService = {
  list: (query: TeamQuery, signal?: AbortSignal) => http.get<PagedResult<Team>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<Team>(`${base}/${id}`, undefined, signal),
  create: (request: SaveTeamRequest) => http.post<Team>(base, request),
  update: (id: string, request: SaveTeamRequest) => http.put<Team>(`${base}/${id}`, request),
  activate: (id: string) => http.post(`${base}/${id}/activate`),
  deactivate: (id: string) => http.post(`${base}/${id}/deactivate`),
  setLeader: (id: string, leaderId: string | null) => http.put(`${base}/${id}/leader`, { leaderId }),
  members: (id: string, signal?: AbortSignal) => http.get<EmployeeListItem[]>(`${base}/${id}/members`, undefined, signal),
  addMembers: (id: string, employeeIds: string[]) => http.post(`${base}/${id}/members`, { employeeIds }),
  removeMember: (id: string, employeeId: string) => http.delete(`${base}/${id}/members/${employeeId}`),
  workload: (id: string, signal?: AbortSignal) => http.get<TeamWorkload>(`${base}/${id}/workload`, undefined, signal),
  assignments: (id: string, signal?: AbortSignal) => http.get<TeamAssignments>(`${base}/${id}/assignments`, undefined, signal),
}
