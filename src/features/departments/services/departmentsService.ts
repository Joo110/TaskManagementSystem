import { http } from '@/shared/services/http'
import type { DateRangeFilter, PageRequest, PagedResult } from '@/shared/types/api'
import type { Department, DepartmentPerformance, DepartmentProject, DepartmentQuery, DepartmentTeam, SaveDepartmentRequest } from '@/features/departments/types'
import type { EmployeeListItem } from '@/features/employees/types'

const base = '/api/departments'

export const departmentsService = {
  list: (query: DepartmentQuery, signal?: AbortSignal) => http.get<PagedResult<Department>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<Department>(`${base}/${id}`, undefined, signal),
  create: (request: SaveDepartmentRequest) => http.post<Department>(base, request),
  update: (id: string, request: SaveDepartmentRequest) => http.put<Department>(`${base}/${id}`, request),
  activate: (id: string) => http.post(`${base}/${id}/activate`),
  deactivate: (id: string) => http.post(`${base}/${id}/deactivate`),
  setManager: (id: string, managerId: string | null) => http.put(`${base}/${id}/manager`, { managerId }),
  employees: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<EmployeeListItem>>(`${base}/${id}/employees`, { ...page }, signal),
  teams: (id: string, signal?: AbortSignal) => http.get<DepartmentTeam[]>(`${base}/${id}/teams`, undefined, signal),
  projects: (id: string, signal?: AbortSignal) => http.get<DepartmentProject[]>(`${base}/${id}/projects`, undefined, signal),
  performance: (id: string, range: DateRangeFilter, signal?: AbortSignal) => http.get<DepartmentPerformance>(`${base}/${id}/performance`, { ...range }, signal),
}
