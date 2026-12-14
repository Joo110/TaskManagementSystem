import { AlarmClock, AtSign, Bell, CalendarDays, CheckCircle2, ClipboardCheck, FolderKanban, LifeBuoy, MessageSquare, Plane, Timer, UserPlus, XCircle } from 'lucide-react'
import type { NotificationType } from '@/shared/constants/enums'

const icons: Partial<Record<NotificationType, typeof Bell>> = {
  TaskAssigned: UserPlus,
  TaskReassigned: UserPlus,
  DeadlineApproaching: AlarmClock,
  TaskOverdue: AlarmClock,
  TaskSubmittedForReview: ClipboardCheck,
  TaskApproved: CheckCircle2,
  TaskRejected: XCircle,
  TaskReadyForTesting: ClipboardCheck,
  TaskCompleted: CheckCircle2,
  NewComment: MessageSquare,
  Mention: AtSign,
  ProjectAssignment: FolderKanban,
  MeetingScheduled: CalendarDays,
  MeetingUpdated: CalendarDays,
  MeetingReminder: CalendarDays,
  TicketAssigned: LifeBuoy,
  TicketUpdated: LifeBuoy,
  TicketSlaBreached: LifeBuoy,
  LeaveDecision: Plane,
  LeaveRequested: Plane,
  TimesheetDecision: Timer,
  TimesheetSubmitted: Timer,
}

const danger: NotificationType[] = ['TaskOverdue', 'TaskRejected', 'TicketSlaBreached']
const success: NotificationType[] = ['TaskApproved', 'TaskCompleted']

export const NotificationIcon = ({ type }: { type: NotificationType }) => {
  const Icon = icons[type] ?? Bell
  const tone = danger.includes(type) ? 'bg-danger-soft text-danger' : success.includes(type) ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary-soft-foreground'
  return (
    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tone}`}>
      <Icon className="size-4" />
    </span>
  )
}
