import type { ActionItemStatus, MeetingStatus, ParticipantResponse, Priority } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface MeetingListItem {
  id: string
  title: string
  startsAt: string
  endsAt: string
  location: string | null
  meetingUrl: string | null
  organizerId: string
  organizerName: string
  status: MeetingStatus
  projectId: string | null
  projectName: string | null
  clientId: string | null
  clientName: string | null
  participantCount: number
}

export interface MeetingParticipant {
  employeeId: string
  fullName: string
  response: ParticipantResponse
  attended: boolean
}

export interface MeetingDecision {
  id: string
  content: string
  recordedById: string
  recordedByName: string
  recordedAt: string
}

export interface MeetingActionItem {
  id: string
  title: string
  description: string | null
  assigneeId: string | null
  assigneeName: string | null
  dueDate: string | null
  status: ActionItemStatus
  convertedTaskId: string | null
}

export interface MeetingDetails {
  id: string
  title: string
  description: string | null
  startsAt: string
  endsAt: string
  location: string | null
  meetingUrl: string | null
  organizerId: string
  organizerName: string
  status: MeetingStatus
  cancellationReason: string | null
  projectId: string | null
  projectName: string | null
  clientId: string | null
  clientName: string | null
  minutesNotes: string | null
  concurrencyStamp: string
  participants: MeetingParticipant[]
  decisions: MeetingDecision[]
  actionItems: MeetingActionItem[]
}

export interface MeetingQuery extends PageRequest {
  from?: string
  to?: string
  status?: MeetingStatus
  projectId?: string
  clientId?: string
  onlyMine?: boolean
}

export interface SaveMeetingRequest {
  title: string
  description: string | null
  startsAt: string
  endsAt: string
  location: string | null
  meetingUrl: string | null
  projectId: string | null
  clientId: string | null
  participantIds: string[] | null
  concurrencyStamp: string | null
}

export interface AddActionItemRequest {
  title: string
  description: string | null
  assigneeId: string | null
  dueDate: string | null
}

export interface ConvertActionItemRequest {
  projectId: string
  priority: Priority
  estimatedHours: number | null
}
