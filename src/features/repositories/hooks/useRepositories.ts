import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { repositoriesService } from '@/features/repositories/services/repositoriesService'
import type { CreateRepositoryRequest, RepositoryQuery, UpdateRepositoryRequest } from '@/features/repositories/types'
import type { PullRequestState } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export const repositoryKeys = {
  all: ['repositories'] as const,
  list: (query: RepositoryQuery) => ['repositories', 'list', query] as const,
  detail: (id: string) => ['repositories', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['repositories', 'detail', id, part, args] as const,
}

export const useRepositoryList = (query: RepositoryQuery, enabled = true) =>
  useQuery({ queryKey: repositoryKeys.list(query), queryFn: ({ signal }) => repositoriesService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useRepository = (id: string) => useQuery({ queryKey: repositoryKeys.detail(id), queryFn: ({ signal }) => repositoriesService.get(id, signal) })
export const useBranches = (id: string, enabled = true) => useQuery({ queryKey: repositoryKeys.sub(id, 'branches'), queryFn: ({ signal }) => repositoriesService.branches(id, signal), enabled })
export const useCommits = (id: string, page: PageRequest, branch: string | undefined, enabled = true) =>
  useQuery({ queryKey: repositoryKeys.sub(id, 'commits', { page, branch }), queryFn: ({ signal }) => repositoriesService.commits(id, page, branch, signal), enabled, placeholderData: keepPreviousData })
export const usePullRequests = (id: string, page: PageRequest, state: PullRequestState | undefined, enabled = true) =>
  useQuery({ queryKey: repositoryKeys.sub(id, 'pulls', { page, state }), queryFn: ({ signal }) => repositoriesService.pullRequests(id, page, state, signal), enabled, placeholderData: keepPreviousData })
export const useRepositoryActivity = (id: string, enabled = true) => useQuery({ queryKey: repositoryKeys.sub(id, 'activity'), queryFn: ({ signal }) => repositoriesService.activity(id, signal), enabled })

export const useCreateRepository = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('repositories')
  return useMutation({ mutationFn: (request: CreateRepositoryRequest) => repositoriesService.create(request), meta: { successMessage: t('messages.linked') }, onSuccess: () => queryClient.invalidateQueries({ queryKey: repositoryKeys.all }) })
}

export const useRepositoryActions = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('repositories')
  const invalidate = () => Promise.all([queryClient.invalidateQueries({ queryKey: repositoryKeys.all }), queryClient.invalidateQueries({ queryKey: ['tasks'] })])
  return {
    update: useMutation({ mutationFn: (request: UpdateRepositoryRequest) => repositoriesService.update(id, request), meta: { successMessage: t('messages.updated') }, onSuccess: invalidate }),
    disconnect: useMutation({ mutationFn: () => repositoriesService.disconnect(id), meta: { successMessage: t('messages.disconnected') }, onSuccess: invalidate }),
    sync: useMutation({ mutationFn: () => repositoriesService.sync(id), onSuccess: invalidate }),
  }
}
