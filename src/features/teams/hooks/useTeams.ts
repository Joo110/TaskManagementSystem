import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { teamsService } from '@/features/teams/services/teamsService'
import type { SaveTeamRequest, TeamQuery } from '@/features/teams/types'

export const teamKeys = {
  all: ['teams'] as const,
  list: (query: TeamQuery) => ['teams', 'list', query] as const,
  detail: (id: string) => ['teams', 'detail', id] as const,
  sub: (id: string, part: string) => ['teams', 'detail', id, part] as const,
}

export const useTeamList = (query: TeamQuery) => useQuery({ queryKey: teamKeys.list(query), queryFn: ({ signal }) => teamsService.list(query, signal), placeholderData: keepPreviousData })
export const useTeam = (id: string) => useQuery({ queryKey: teamKeys.detail(id), queryFn: ({ signal }) => teamsService.get(id, signal) })
export const useTeamMembers = (id: string, enabled = true) => useQuery({ queryKey: teamKeys.sub(id, 'members'), queryFn: ({ signal }) => teamsService.members(id, signal), enabled })
export const useTeamWorkload = (id: string, enabled = true) => useQuery({ queryKey: teamKeys.sub(id, 'workload'), queryFn: ({ signal }) => teamsService.workload(id, signal), enabled })
export const useTeamAssignments = (id: string, enabled = true) => useQuery({ queryKey: teamKeys.sub(id, 'assignments'), queryFn: ({ signal }) => teamsService.assignments(id, signal), enabled })

const useInvalidateTeams = () => {
  const queryClient = useQueryClient()
  return () => Promise.all([queryClient.invalidateQueries({ queryKey: teamKeys.all }), queryClient.invalidateQueries({ queryKey: ['employees'] }), queryClient.invalidateQueries({ queryKey: ['departments'] })])
}

export const useSaveTeam = (id?: string) => {
  const invalidate = useInvalidateTeams()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveTeamRequest) => (id ? teamsService.update(id, request) : teamsService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created') },
    onSuccess: invalidate,
  })
}

export const useTeamStatus = (id: string) => {
  const invalidate = useInvalidateTeams()
  const { t } = useTranslation('teams')
  return useMutation({ mutationFn: (active: boolean) => (active ? teamsService.activate(id) : teamsService.deactivate(id)), meta: { successMessage: t('statusChanged') }, onSuccess: invalidate })
}

export const useTeamMembership = (id: string) => {
  const invalidate = useInvalidateTeams()
  const { t } = useTranslation('teams')
  const add = useMutation({ mutationFn: (employeeIds: string[]) => teamsService.addMembers(id, employeeIds), meta: { successMessage: t('membersAdded') }, onSuccess: invalidate })
  const remove = useMutation({ mutationFn: (employeeId: string) => teamsService.removeMember(id, employeeId), meta: { successMessage: t('memberRemoved') }, onSuccess: invalidate })
  return { add, remove }
}
