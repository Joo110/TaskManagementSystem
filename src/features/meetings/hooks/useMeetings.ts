import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { meetingsService } from '@/features/meetings/services/meetingsService'
import type { AddActionItemRequest, ConvertActionItemRequest, MeetingQuery, SaveMeetingRequest } from '@/features/meetings/types'
import type { ParticipantResponse } from '@/shared/constants/enums'

export const meetingKeys = {
  list: (query: MeetingQuery) => ['meetings', 'list', query] as const,
  detail: (id: string) => ['meetings', 'detail', id] as const,
}

export const useMeetingList = (query: MeetingQuery, enabled = true) =>
  useQuery({ queryKey: meetingKeys.list(query), queryFn: ({ signal }) => meetingsService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useMeeting = (id: string | undefined) => useQuery({ queryKey: meetingKeys.detail(id ?? ''), queryFn: ({ signal }) => meetingsService.get(id ?? '', signal), enabled: Boolean(id) })

export const useSaveMeeting = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveMeetingRequest) => (id ? meetingsService.update(id, request) : meetingsService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (meeting) => {
      queryClient.setQueryData(meetingKeys.detail(meeting.id), meeting)
      return queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })
}

export const useMeetingActions = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('meetings')
  const invalidate = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['meetings'] }), queryClient.invalidateQueries({ queryKey: ['clients'] })])
  return {
    cancel: useMutation({ mutationFn: (reason: string) => meetingsService.cancel(id, reason), meta: { successMessage: t('messages.cancelled') }, onSuccess: invalidate }),
    complete: useMutation({ mutationFn: ({ minutes, attendees }: { minutes: string | null; attendees: string[] }) => meetingsService.complete(id, minutes, attendees), meta: { successMessage: t('messages.completed') }, onSuccess: invalidate }),
    addParticipants: useMutation({ mutationFn: (employeeIds: string[]) => meetingsService.addParticipants(id, employeeIds), meta: { successMessage: t('messages.participantsAdded') }, onSuccess: invalidate }),
    removeParticipant: useMutation({ mutationFn: (employeeId: string) => meetingsService.removeParticipant(id, employeeId), meta: { successMessage: t('messages.participantRemoved') }, onSuccess: invalidate }),
    respond: useMutation({ mutationFn: (response: ParticipantResponse) => meetingsService.respond(id, response), meta: { successMessage: t('messages.responded') }, onSuccess: invalidate }),
    addDecision: useMutation({ mutationFn: (content: string) => meetingsService.addDecision(id, content), meta: { successMessage: t('messages.decisionAdded') }, onSuccess: invalidate }),
    addActionItem: useMutation({ mutationFn: (request: AddActionItemRequest) => meetingsService.addActionItem(id, request), meta: { successMessage: t('messages.actionAdded') }, onSuccess: invalidate }),
    completeActionItem: useMutation({ mutationFn: (actionItemId: string) => meetingsService.completeActionItem(id, actionItemId), onSuccess: invalidate }),
    convertActionItem: useMutation({
      mutationFn: ({ actionItemId, request }: { actionItemId: string; request: ConvertActionItemRequest }) => meetingsService.convertActionItem(id, actionItemId, request),
      meta: { successMessage: t('messages.converted') },
      onSuccess: () => Promise.all([invalidate(), queryClient.invalidateQueries({ queryKey: ['tasks'] })]),
    }),
  }
}
