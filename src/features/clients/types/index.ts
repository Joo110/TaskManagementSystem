import type { ClientStatus, ContractStatus, MeetingStatus, ProjectStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface ClientListItem {
  id: string
  companyName: string
  contactPerson: string | null
  email: string | null
  phone: string | null
  industry: string | null
  status: ClientStatus
  isArchived: boolean
  activeProjectCount: number
  createdAt: string
}

export interface ClientDetails {
  id: string
  companyName: string
  contactPerson: string | null
  email: string | null
  phone: string | null
  address: string | null
  website: string | null
  industry: string | null
  status: ClientStatus
  notes: string | null
  isArchived: boolean
  archivedAt: string | null
  projectCount: number
  contractCount: number
  createdAt: string
  updatedAt: string | null
  concurrencyStamp: string
}

export interface ClientProject {
  id: string
  name: string
  code: string
  status: ProjectStatus
  progressPercentage: number
  startDate: string
  expectedEndDate: string | null
}

export interface ClientContract {
  id: string
  title: string
  contractNumber: string
  startDate: string
  endDate: string | null
  value: number
  currency: string
  status: ContractStatus
  notes: string | null
  createdAt: string
}

export interface ClientNote {
  id: string
  authorId: string
  authorName: string
  content: string
  createdAt: string
}

export interface ClientMeeting {
  id: string
  title: string
  startsAt: string
  endsAt: string
  status: MeetingStatus
  organizerName: string
}

export interface ClientQuery extends PageRequest {
  status?: ClientStatus
  industry?: string
  includeArchived?: boolean
}

export interface SaveClientRequest {
  companyName: string
  contactPerson: string | null
  email: string | null
  phone: string | null
  address: string | null
  website: string | null
  industry: string | null
  status: ClientStatus
  notes: string | null
  concurrencyStamp: string | null
}

export interface SaveContractRequest {
  title: string
  contractNumber: string
  startDate: string
  endDate: string | null
  value: number
  currency: string
  status: ContractStatus
  notes: string | null
}
