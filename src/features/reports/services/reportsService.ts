import { http } from '@/shared/services/http'
import type { DashboardFilter } from '@/features/dashboard/types'
import type { MonthlyAttendanceReport } from '@/features/attendance/types'
import type { ReportKind } from '@/shared/constants/enums'
import type { AssetReportRow, DepartmentWorkloadRow, EmployeePerformanceRow, ProjectPerformanceRow, SupportTicketRow, TaskCompletionRow, TimeTrackingRow } from '@/features/reports/types'

const base = '/api/reports'

export const reportsService = {
  employeePerformance: (filter: DashboardFilter, signal?: AbortSignal) => http.get<EmployeePerformanceRow[]>(`${base}/employee-performance`, { ...filter }, signal),
  taskCompletion: (filter: DashboardFilter, signal?: AbortSignal) => http.get<TaskCompletionRow[]>(`${base}/task-completion`, { ...filter }, signal),
  projectPerformance: (filter: DashboardFilter, signal?: AbortSignal) => http.get<ProjectPerformanceRow[]>(`${base}/project-performance`, { ...filter }, signal),
  attendance: (year: number, month: number, departmentId: string | undefined, signal?: AbortSignal) => http.get<MonthlyAttendanceReport>(`${base}/attendance`, { year, month, departmentId }, signal),
  timeTracking: (filter: DashboardFilter, signal?: AbortSignal) => http.get<TimeTrackingRow[]>(`${base}/time-tracking`, { ...filter }, signal),
  departmentWorkload: (signal?: AbortSignal) => http.get<DepartmentWorkloadRow[]>(`${base}/department-workload`, undefined, signal),
  supportTickets: (filter: DashboardFilter, signal?: AbortSignal) => http.get<SupportTicketRow[]>(`${base}/support-tickets`, { ...filter }, signal),
  itAssets: (signal?: AbortSignal) => http.get<AssetReportRow[]>(`${base}/it-assets`, undefined, signal),
  exportCsv: (kind: ReportKind, filter: DashboardFilter & { year?: number; month?: number }) => http.download(`${base}/${kind}/export`, { ...filter }),
}
