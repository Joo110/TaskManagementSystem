import { http } from '@/shared/services/http'
import type { PageRequest, PagedResult } from '@/shared/types/api'
import type { PullRequestState } from '@/shared/constants/enums'
import type { Branch, Commit, CreateRepositoryRequest, PullRequest, Repository, RepositoryActivity, RepositoryQuery, RepositorySyncResult, UpdateRepositoryRequest } from '@/features/repositories/types'

const base = '/api/repositories'

export const repositoriesService = {
  list: (query: RepositoryQuery, signal?: AbortSignal) => http.get<PagedResult<Repository>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<Repository>(`${base}/${id}`, undefined, signal),
  create: (request: CreateRepositoryRequest) => http.post<Repository>(base, request),
  update: (id: string, request: UpdateRepositoryRequest) => http.put<Repository>(`${base}/${id}`, request),
  disconnect: (id: string) => http.post(`${base}/${id}/disconnect`),
  sync: (id: string) => http.post<RepositorySyncResult>(`${base}/${id}/sync`),
  branches: (id: string, signal?: AbortSignal) => http.get<Branch[]>(`${base}/${id}/branches`, undefined, signal),
  commits: (id: string, page: PageRequest, branch: string | undefined, signal?: AbortSignal) => http.get<PagedResult<Commit>>(`${base}/${id}/commits`, { ...page, branch }, signal),
  pullRequests: (id: string, page: PageRequest, state: PullRequestState | undefined, signal?: AbortSignal) => http.get<PagedResult<PullRequest>>(`${base}/${id}/pull-requests`, { ...page, state }, signal),
  activity: (id: string, signal?: AbortSignal) => http.get<RepositoryActivity>(`${base}/${id}/activity`, undefined, signal),
}
