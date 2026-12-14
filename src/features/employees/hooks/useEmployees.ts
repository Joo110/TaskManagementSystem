import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { employeesService } from '@/features/employees/services/employeesService'
import type { EmployeeQuery, EmployeeWriteRequest } from '@/features/employees/types'
import type { DateRangeFilter, PageRequest } from '@/shared/types/api'
import type { TaskQuery } from '@/features/tasks/types'
import type { TimesheetPeriod } from '@/features/time-tracking/types'

export const employeeKeys = {
  all: ['employees'] as const,
  list: (query: EmployeeQuery) => ['employees', 'list', query] as const,
  detail: (id: string) => ['employees', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['employees', 'detail', id, part, args] as const,
}

export const useEmployeeList = (query: EmployeeQuery) =>
  useQuery({ queryKey: employeeKeys.list(query), queryFn: ({ signal }) => employeesService.list(query, signal), placeholderData: keepPreviousData })

export const useEmployee = (id: string | undefined) =>
  useQuery({ queryKey: employeeKeys.detail(id ?? ''), queryFn: ({ signal }) => employeesService.get(id ?? '', signal), enabled: Boolean(id) })

export const useEmployeeProjects = (id: string) => useQuery({ queryKey: employeeKeys.sub(id, 'projects'), queryFn: ({ signal }) => employeesService.projects(id, signal) })

export const useEmployeeTasks = (id: string, query: TaskQuery) =>
  useQuery({ queryKey: employeeKeys.sub(id, 'tasks', query), queryFn: ({ signal }) => employeesService.tasks(id, query, signal), placeholderData: keepPreviousData })

export const useEmployeeWorkload = (id: string) => useQuery({ queryKey: employeeKeys.sub(id, 'workload'), queryFn: ({ signal }) => employeesService.workload(id, signal) })

export const useEmployeeWorkHistory = (id: string, page: PageRequest) =>
  useQuery({ queryKey: employeeKeys.sub(id, 'history', page), queryFn: ({ signal }) => employeesService.workHistory(id, page, signal), placeholderData: keepPreviousData })

export const useEmployeeActivity = (id: string, page: PageRequest) =>
  useQuery({ queryKey: employeeKeys.sub(id, 'activity', page), queryFn: ({ signal }) => employeesService.activity(id, page, signal), placeholderData: keepPreviousData })

export const useEmployeeAttendanceSummary = (id: string, range: DateRangeFilter) =>
  useQuery({ queryKey: employeeKeys.sub(id, 'attendance', range), queryFn: ({ signal }) => employeesService.attendanceSummary(id, range, signal) })

export const useEmployeeTimeSummary = (id: string, period: TimesheetPeriod, date?: string) =>
  useQuery({ queryKey: employeeKeys.sub(id, 'time', { period, date }), queryFn: ({ signal }) => employeesService.timeSummary(id, period, date, signal) })

export const useSaveEmployee = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: EmployeeWriteRequest) => (id ? employeesService.update(id, request) : employeesService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (employee) => {
      queryClient.setQueryData(employeeKeys.detail(employee.id), employee)
      return queryClient.invalidateQueries({ queryKey: ['employees', 'list'] })
    },
  })
}

export const useEmployeeStatus = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('employees')
  return useMutation({
    mutationFn: (active: boolean) => (active ? employeesService.activate(id) : employeesService.deactivate(id)),
    meta: { successMessage: t('statusChanged') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export const useSetProfileImage = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('employees')
  return useMutation({
    mutationFn: (fileId: string | null) => employeesService.setProfileImage(id, fileId),
    meta: { successMessage: t('photoUpdated') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}
