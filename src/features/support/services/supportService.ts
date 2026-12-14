import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { Priority, TicketStatus } from '@/shared/constants/enums'
import type { CreateTicketRequest, TicketComment, TicketDetails, TicketHistory, TicketListItem, TicketQuery, UpdateTicketRequest } from '@/features/support/types'

const base = '/api/support-tickets'

export const supportService = {
  list: (query: TicketQuery, signal?: AbortSignal) => http.get<PagedResult<TicketListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<TicketDetails>(`${base}/${id}`, undefined, signal),
  create: (request: CreateTicketRequest) => http.post<TicketDetails>(base, request),
  update: (id: string, request: UpdateTicketRequest) => http.put<TicketDetails>(`${base}/${id}`, request),
  assign: (id: string, technicianId: string) => http.post<TicketDetails>(`${base}/${id}/assign`, { technicianId }),
  changePriority: (id: string, priority: Priority) => http.post<TicketDetails>(`${base}/${id}/priority`, { priority }),
  changeStatus: (id: string, status: TicketStatus, resolutionNotes: string | null) => http.post<TicketDetails>(`${base}/${id}/status`, { status, resolutionNotes }),
  comments: (id: string, signal?: AbortSignal) => http.get<TicketComment[]>(`${base}/${id}/comments`, undefined, signal),
  addComment: (id: string, content: string, isInternal: boolean) => http.post<TicketComment>(`${base}/${id}/comments`, { content, isInternal }),
  history: (id: string, signal?: AbortSignal) => http.get<TicketHistory[]>(`${base}/${id}/history`, undefined, signal),
}
