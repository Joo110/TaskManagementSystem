import { http } from '@/shared/services/http'
import type { PageRequest, PagedResult } from '@/shared/types/api'
import type { ClientContract, ClientDetails, ClientListItem, ClientMeeting, ClientNote, ClientProject, ClientQuery, SaveClientRequest, SaveContractRequest } from '@/features/clients/types'

const base = '/api/clients'

export const clientsService = {
  list: (query: ClientQuery, signal?: AbortSignal) => http.get<PagedResult<ClientListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<ClientDetails>(`${base}/${id}`, undefined, signal),
  create: (request: SaveClientRequest) => http.post<ClientDetails>(base, request),
  update: (id: string, request: SaveClientRequest) => http.put<ClientDetails>(`${base}/${id}`, request),
  archive: (id: string) => http.post(`${base}/${id}/archive`),
  restore: (id: string) => http.post(`${base}/${id}/restore`),
  projects: (id: string, signal?: AbortSignal) => http.get<ClientProject[]>(`${base}/${id}/projects`, undefined, signal),
  contracts: (id: string, signal?: AbortSignal) => http.get<ClientContract[]>(`${base}/${id}/contracts`, undefined, signal),
  addContract: (id: string, request: SaveContractRequest) => http.post<ClientContract>(`${base}/${id}/contracts`, request),
  updateContract: (id: string, contractId: string, request: SaveContractRequest) => http.put<ClientContract>(`${base}/${id}/contracts/${contractId}`, request),
  meetings: (id: string, signal?: AbortSignal) => http.get<ClientMeeting[]>(`${base}/${id}/meetings`, undefined, signal),
  notes: (id: string, page: PageRequest, signal?: AbortSignal) => http.get<PagedResult<ClientNote>>(`${base}/${id}/notes`, { ...page }, signal),
  addNote: (id: string, content: string) => http.post<ClientNote>(`${base}/${id}/notes`, { content }),
}
