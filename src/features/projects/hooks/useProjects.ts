import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { projectsService } from '@/features/projects/services/projectsService'
import type { ProjectQuery, SaveMilestoneRequest, SaveProjectRequest } from '@/features/projects/types'
import type { ProjectStatus } from '@/shared/constants/enums'
import type { DateRangeFilter, PageRequest } from '@/shared/types/api'
import type { TaskQuery } from '@/features/tasks/types'

export const projectKeys = {
  all: ['projects'] as const,
  list: (query: ProjectQuery) => ['projects', 'list', query] as const,
  detail: (id: string) => ['projects', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['projects', 'detail', id, part, args] as const,
}

export const useProjectList = (query: ProjectQuery) => useQuery({ queryKey: projectKeys.list(query), queryFn: ({ signal }) => projectsService.list(query, signal), placeholderData: keepPreviousData })
export const useProject = (id: string | undefined) => useQuery({ queryKey: projectKeys.detail(id ?? ''), queryFn: ({ signal }) => projectsService.get(id ?? '', signal), enabled: Boolean(id) })
export const useProjectTasks = (id: string, query: TaskQuery, enabled = true) =>
  useQuery({ queryKey: projectKeys.sub(id, 'tasks', query), queryFn: ({ signal }) => projectsService.tasks(id, query, signal), enabled, placeholderData: keepPreviousData })
export const useProjectOverdueTasks = (id: string, page: PageRequest, enabled = true) =>
  useQuery({ queryKey: projectKeys.sub(id, 'overdue', page), queryFn: ({ signal }) => projectsService.overdueTasks(id, page, signal), enabled, placeholderData: keepPreviousData })
export const useProjectFinancials = (id: string, enabled = true) => useQuery({ queryKey: projectKeys.sub(id, 'financials'), queryFn: ({ signal }) => projectsService.financials(id, signal), enabled })
export const useProjectTimeSummary = (id: string, range: DateRangeFilter, enabled = true) =>
  useQuery({ queryKey: projectKeys.sub(id, 'time', range), queryFn: ({ signal }) => projectsService.timeSummary(id, range, signal), enabled })
export const useProjectHistory = (id: string, page: PageRequest, enabled = true) =>
  useQuery({ queryKey: projectKeys.sub(id, 'history', page), queryFn: ({ signal }) => projectsService.history(id, page, signal), enabled, placeholderData: keepPreviousData })

const useInvalidateProject = (id?: string) => {
  const queryClient = useQueryClient()
  return () => (id ? queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) }) : Promise.resolve()).then(() => queryClient.invalidateQueries({ queryKey: ['projects', 'list'] }))
}

export const useSaveProject = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveProjectRequest) => (id ? projectsService.update(id, request) : projectsService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (project) => {
      queryClient.setQueryData(projectKeys.detail(project.id), project)
      return queryClient.invalidateQueries({ queryKey: ['projects', 'list'] })
    },
  })
}

export const useProjectActions = (id: string) => {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateProject(id)
  const { t } = useTranslation('projects')
  return {
    changeStatus: useMutation({
      mutationFn: (status: ProjectStatus) => projectsService.changeStatus(id, status),
      meta: { successMessage: t('messages.statusChanged') },
      onSuccess: (project) => {
        queryClient.setQueryData(projectKeys.detail(id), project)
        return invalidate()
      },
    }),
    archive: useMutation({ mutationFn: (archive: boolean) => (archive ? projectsService.archive(id) : projectsService.restore(id)), meta: { successMessage: t('messages.archiveChanged') }, onSuccess: invalidate }),
    remove: useMutation({ mutationFn: () => projectsService.remove(id), meta: { successMessage: t('messages.deleted') }, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', 'list'] }) }),
    setManager: useMutation({ mutationFn: (managerId: string) => projectsService.setManager(id, managerId), meta: { successMessage: t('messages.managerChanged') }, onSuccess: invalidate }),
    addMembers: useMutation({ mutationFn: (members: { employeeId: string; role: string | null }[]) => projectsService.addMembers(id, members), meta: { successMessage: t('messages.membersAdded') }, onSuccess: invalidate }),
    removeMember: useMutation({ mutationFn: (employeeId: string) => projectsService.removeMember(id, employeeId), meta: { successMessage: t('messages.memberRemoved') }, onSuccess: invalidate }),
    assignTeams: useMutation({ mutationFn: (teamIds: string[]) => projectsService.assignTeams(id, teamIds), meta: { successMessage: t('messages.teamsAssigned') }, onSuccess: invalidate }),
    removeTeam: useMutation({ mutationFn: (teamId: string) => projectsService.removeTeam(id, teamId), meta: { successMessage: t('messages.teamRemoved') }, onSuccess: invalidate }),
    recalculate: useMutation({ mutationFn: () => projectsService.recalculateProgress(id), meta: { successMessage: t('messages.recalculated') }, onSuccess: invalidate }),
  }
}

export const useMilestoneActions = (projectId: string) => {
  const invalidate = useInvalidateProject(projectId)
  const { t } = useTranslation()
  return {
    save: useMutation({
      mutationFn: ({ milestoneId, request }: { milestoneId?: string; request: SaveMilestoneRequest }) => (milestoneId ? projectsService.updateMilestone(projectId, milestoneId, request) : projectsService.addMilestone(projectId, request)),
      meta: { successMessage: t('forms.saved') },
      onSuccess: invalidate,
    }),
    toggle: useMutation({
      mutationFn: ({ milestoneId, complete }: { milestoneId: string; complete: boolean }) => (complete ? projectsService.completeMilestone(projectId, milestoneId) : projectsService.reopenMilestone(projectId, milestoneId)),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (milestoneId: string) => projectsService.deleteMilestone(projectId, milestoneId), meta: { successMessage: t('forms.deleted') }, onSuccess: invalidate }),
  }
}
