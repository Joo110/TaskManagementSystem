import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { departmentsService } from '@/features/departments/services/departmentsService'
import type { DepartmentQuery, SaveDepartmentRequest } from '@/features/departments/types'
import type { DateRangeFilter, PageRequest } from '@/shared/types/api'

export const departmentKeys = {
  all: ['departments'] as const,
  list: (query: DepartmentQuery) => ['departments', 'list', query] as const,
  detail: (id: string) => ['departments', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['departments', 'detail', id, part, args] as const,
}

export const useDepartmentList = (query: DepartmentQuery) =>
  useQuery({ queryKey: departmentKeys.list(query), queryFn: ({ signal }) => departmentsService.list(query, signal), placeholderData: keepPreviousData })
export const useDepartment = (id: string) => useQuery({ queryKey: departmentKeys.detail(id), queryFn: ({ signal }) => departmentsService.get(id, signal) })
export const useDepartmentEmployees = (id: string, page: PageRequest, enabled = true) =>
  useQuery({ queryKey: departmentKeys.sub(id, 'employees', page), queryFn: ({ signal }) => departmentsService.employees(id, page, signal), enabled, placeholderData: keepPreviousData })
export const useDepartmentTeams = (id: string, enabled = true) => useQuery({ queryKey: departmentKeys.sub(id, 'teams'), queryFn: ({ signal }) => departmentsService.teams(id, signal), enabled })
export const useDepartmentProjects = (id: string, enabled = true) => useQuery({ queryKey: departmentKeys.sub(id, 'projects'), queryFn: ({ signal }) => departmentsService.projects(id, signal), enabled })
export const useDepartmentPerformance = (id: string, range: DateRangeFilter, enabled = true) =>
  useQuery({ queryKey: departmentKeys.sub(id, 'performance', range), queryFn: ({ signal }) => departmentsService.performance(id, range, signal), enabled })

export const useSaveDepartment = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveDepartmentRequest) => (id ? departmentsService.update(id, request) : departmentsService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}

export const useDepartmentStatus = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('departments')
  return useMutation({
    mutationFn: (active: boolean) => (active ? departmentsService.activate(id) : departmentsService.deactivate(id)),
    meta: { successMessage: t('statusChanged') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}
