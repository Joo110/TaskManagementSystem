import { http } from '@/shared/services/http'
import type { DashboardFilter, DashboardOverview, DepartmentPerformanceItem, ProjectProgressItem, UpcomingDeadline } from '@/features/dashboard/types'
import type { EmployeeWorkload } from '@/features/employees/types'
import type { ActivityLog } from '@/features/activity-logs/types'

const base = '/api/dashboard'

export const dashboardService = {
  overview: (filter: DashboardFilter, signal?: AbortSignal) => http.get<DashboardOverview>(`${base}/overview`, { ...filter }, signal),
  workload: (filter: DashboardFilter, signal?: AbortSignal) => http.get<EmployeeWorkload[]>(`${base}/workload`, { ...filter }, signal),
  projectProgress: (filter: DashboardFilter, signal?: AbortSignal) => http.get<ProjectProgressItem[]>(`${base}/project-progress`, { ...filter }, signal),
  departmentPerformance: (filter: DashboardFilter, signal?: AbortSignal) => http.get<DepartmentPerformanceItem[]>(`${base}/department-performance`, { ...filter }, signal),
  upcomingDeadlines: (filter: DashboardFilter, days: number, signal?: AbortSignal) => http.get<UpcomingDeadline[]>(`${base}/upcoming-deadlines`, { ...filter, days }, signal),
  recentActivity: (take: number, signal?: AbortSignal) => http.get<ActivityLog[]>(`${base}/recent-activity`, { take }, signal),
}
