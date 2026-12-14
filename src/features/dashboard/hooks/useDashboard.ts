import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { dashboardService } from '@/features/dashboard/services/dashboardService'
import type { DashboardFilter } from '@/features/dashboard/types'

const options = { placeholderData: keepPreviousData, staleTime: 60_000 }

export const useDashboardOverview = (filter: DashboardFilter) => useQuery({ queryKey: ['dashboard', 'overview', filter], queryFn: ({ signal }) => dashboardService.overview(filter, signal), ...options })
export const useDashboardWorkload = (filter: DashboardFilter) => useQuery({ queryKey: ['dashboard', 'workload', filter], queryFn: ({ signal }) => dashboardService.workload(filter, signal), ...options })
export const useProjectProgress = (filter: DashboardFilter) => useQuery({ queryKey: ['dashboard', 'projects', filter], queryFn: ({ signal }) => dashboardService.projectProgress(filter, signal), ...options })
export const useDepartmentPerformance = (filter: DashboardFilter, enabled: boolean) =>
  useQuery({ queryKey: ['dashboard', 'departments', filter], queryFn: ({ signal }) => dashboardService.departmentPerformance(filter, signal), enabled, ...options })
export const useUpcomingDeadlines = (filter: DashboardFilter, days: number) =>
  useQuery({ queryKey: ['dashboard', 'deadlines', filter, days], queryFn: ({ signal }) => dashboardService.upcomingDeadlines(filter, days, signal), ...options })
export const useRecentActivity = (take: number) => useQuery({ queryKey: ['dashboard', 'activity', take], queryFn: ({ signal }) => dashboardService.recentActivity(take, signal), ...options })
