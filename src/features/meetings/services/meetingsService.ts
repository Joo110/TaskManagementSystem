import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { ParticipantResponse } from '@/shared/constants/enums'
import type { AddActionItemRequest, ConvertActionItemRequest, MeetingActionItem, MeetingDecision, MeetingDetails, MeetingListItem, MeetingQuery, SaveMeetingRequest } from '@/features/meetings/types'
import type { TaskDetails } from '@/features/tasks/types'

const base = '/api/meetings'

export const meetingsService = {
  list: (query: MeetingQuery, signal?: AbortSignal) => http.get<PagedResult<MeetingListItem>>(base, { ...query }, signal),
  get: (id: string, signal?: AbortSignal) => http.get<MeetingDetails>(`${base}/${id}`, undefined, signal),
  create: (request: SaveMeetingRequest) => http.post<MeetingDetails>(base, request),
  update: (id: string, request: SaveMeetingRequest) => http.put<MeetingDetails>(`${base}/${id}`, request),
  cancel: (id: string, reason: string) => http.post<MeetingDetails>(`${base}/${id}/cancel`, { reason }),
  complete: (id: string, minutesNotes: string | null, attendeeIds: string[]) => http.post<MeetingDetails>(`${base}/${id}/complete`, { minutesNotes, attendeeIds }),
  addParticipants: (id: string, employeeIds: string[]) => http.post<MeetingDetails>(`${base}/${id}/participants`, { employeeIds }),
  removeParticipant: (id: string, employeeId: string) => http.delete(`${base}/${id}/participants/${employeeId}`),
  respond: (id: string, response: ParticipantResponse) => http.post(`${base}/${id}/respond`, { response }),
  addDecision: (id: string, content: string) => http.post<MeetingDecision>(`${base}/${id}/decisions`, { content }),
  addActionItem: (id: string, request: AddActionItemRequest) => http.post<MeetingActionItem>(`${base}/${id}/action-items`, request),
  completeActionItem: (id: string, actionItemId: string) => http.post<MeetingActionItem>(`${base}/${id}/action-items/${actionItemId}/complete`),
  convertActionItem: (id: string, actionItemId: string, request: ConvertActionItemRequest) => http.post<TaskDetails>(`${base}/${id}/action-items/${actionItemId}/convert-to-task`, request),
}
