import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { reportsService } from '@/features/reports/services/reportsService'
import type { DashboardFilter } from '@/features/dashboard/types'

const options = { placeholderData: keepPreviousData, staleTime: 60_000 }

export const useEmployeePerformance = (filter: DashboardFilter, enabled = true) => useQuery({ queryKey: ['reports', 'employee-performance', filter], queryFn: ({ signal }) => reportsService.employeePerformance(filter, signal), enabled, ...options })
export const useTaskCompletion = (filter: DashboardFilter, enabled = true) => useQuery({ queryKey: ['reports', 'task-completion', filter], queryFn: ({ signal }) => reportsService.taskCompletion(filter, signal), enabled, ...options })
export const useProjectPerformance = (filter: DashboardFilter, enabled = true) => useQuery({ queryKey: ['reports', 'project-performance', filter], queryFn: ({ signal }) => reportsService.projectPerformance(filter, signal), enabled, ...options })
export const useAttendanceReport = (year: number, month: number, departmentId: string | undefined, enabled = true) =>
  useQuery({ queryKey: ['reports', 'attendance', year, month, departmentId], queryFn: ({ signal }) => reportsService.attendance(year, month, departmentId, signal), enabled, ...options })
export const useTimeTrackingReport = (filter: DashboardFilter, enabled = true) => useQuery({ queryKey: ['reports', 'time-tracking', filter], queryFn: ({ signal }) => reportsService.timeTracking(filter, signal), enabled, ...options })
export const useDepartmentWorkload = (enabled = true) => useQuery({ queryKey: ['reports', 'department-workload'], queryFn: ({ signal }) => reportsService.departmentWorkload(signal), enabled, ...options })
export const useSupportReport = (filter: DashboardFilter, enabled = true) => useQuery({ queryKey: ['reports', 'support-tickets', filter], queryFn: ({ signal }) => reportsService.supportTickets(filter, signal), enabled, ...options })
export const useAssetReport = (enabled = true) => useQuery({ queryKey: ['reports', 'it-assets'], queryFn: ({ signal }) => reportsService.itAssets(signal), enabled, ...options })
