import { useTranslation } from 'react-i18next'
import { Badge, type Tone } from '@/shared/components/Badge'

const toneMaps: Record<string, Record<string, Tone>> = {
  ProjectStatus: { Planning: 'info', Active: 'primary', OnHold: 'warning', Completed: 'success', Cancelled: 'neutral' },
  WorkTaskStatus: { ToDo: 'neutral', InProgress: 'info', InReview: 'primary', Testing: 'accent', Completed: 'success', Blocked: 'danger', Cancelled: 'neutral' },
  Priority: { Low: 'neutral', Medium: 'info', High: 'warning', Critical: 'danger' },
  EmploymentStatus: { Probation: 'info', Active: 'success', OnLeave: 'warning', Suspended: 'danger', Resigned: 'neutral', Terminated: 'neutral' },
  ClientStatus: { Prospect: 'info', Active: 'success', Inactive: 'neutral', Archived: 'neutral' },
  ContractStatus: { Draft: 'neutral', Active: 'success', Expired: 'warning', Terminated: 'danger' },
  RepositoryConnectionStatus: { Pending: 'warning', Connected: 'success', Failed: 'danger', Disconnected: 'neutral' },
  PullRequestState: { Open: 'info', Closed: 'neutral', Merged: 'primary' },
  AttendanceStatus: { CheckedIn: 'info', Present: 'success', Late: 'warning', EarlyDeparture: 'warning', LateAndEarlyDeparture: 'danger' },
  TimesheetStatus: { Draft: 'neutral', Submitted: 'info', Approved: 'success', Rejected: 'danger' },
  TicketStatus: { Open: 'info', Assigned: 'primary', InProgress: 'accent', WaitingForInformation: 'warning', Resolved: 'success', Closed: 'neutral' },
  AssetStatus: { InStock: 'info', InUse: 'success', UnderMaintenance: 'warning', Retired: 'neutral', Lost: 'danger' },
  MaintenanceStatus: { Scheduled: 'info', InProgress: 'accent', Completed: 'success', Cancelled: 'neutral' },
  MeetingStatus: { Scheduled: 'info', Completed: 'success', Cancelled: 'neutral' },
  ParticipantResponse: { Pending: 'neutral', Accepted: 'success', Declined: 'danger', Tentative: 'warning' },
  ActionItemStatus: { Open: 'info', Done: 'success', ConvertedToTask: 'primary' },
  LeaveStatus: { Pending: 'warning', Approved: 'success', Rejected: 'danger', Cancelled: 'neutral' },
  ReviewDecision: { Approved: 'success', Rejected: 'danger' },
}

export type EnumName =
  | 'ProjectStatus' | 'WorkTaskStatus' | 'Priority' | 'EmploymentStatus' | 'ClientStatus' | 'ContractStatus' | 'RepositoryConnectionStatus'
  | 'PullRequestState' | 'AttendanceStatus' | 'TimesheetStatus' | 'TicketStatus' | 'AssetStatus' | 'MaintenanceStatus' | 'MeetingStatus'
  | 'ParticipantResponse' | 'ActionItemStatus' | 'LeaveStatus' | 'ReviewDecision'

export const toneFor = (enumName: EnumName, value: string): Tone => toneMaps[enumName]?.[value] ?? 'neutral'

export const StatusBadge = ({ type, value, dot = true }: { type: EnumName; value: string; dot?: boolean }) => {
  const { t } = useTranslation('enums')
  return (
    <Badge tone={toneFor(type, value)} dot={dot}>
      {t(`${type}.${value}`)}
    </Badge>
  )
}
