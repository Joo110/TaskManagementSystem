export const employmentTypes = ['FullTime', 'PartTime', 'Contract', 'Intern', 'Freelance'] as const
export const employmentStatuses = ['Probation', 'Active', 'OnLeave', 'Suspended', 'Resigned', 'Terminated'] as const
export const priorities = ['Low', 'Medium', 'High', 'Critical'] as const
export const clientStatuses = ['Prospect', 'Active', 'Inactive', 'Archived'] as const
export const contractStatuses = ['Draft', 'Active', 'Expired', 'Terminated'] as const
export const projectStatuses = ['Planning', 'Active', 'OnHold', 'Completed', 'Cancelled'] as const
export const taskStatuses = ['ToDo', 'InProgress', 'InReview', 'Testing', 'Completed', 'Blocked', 'Cancelled'] as const
export const taskHistoryActions = [
  'Created', 'Updated', 'Assigned', 'Reassigned', 'Unassigned', 'TeamAssigned', 'PriorityChanged', 'StatusChanged',
  'DeadlineChanged', 'CommentAdded', 'AttachmentAdded', 'AttachmentRemoved', 'SubmittedForReview', 'ReviewApproved',
  'ReviewRejected', 'TestingApproved', 'TestingRejected', 'Completed', 'Blocked', 'Unblocked', 'Cancelled', 'Reopened',
  'Archived', 'DependencyAdded', 'DependencyRemoved', 'CodeLinked', 'TimeLogged',
] as const
export const reviewStages = ['CodeReview', 'Testing'] as const
export const reviewDecisions = ['Approved', 'Rejected'] as const
export const gitProviders = ['GitHub', 'GitLab'] as const
export const repositoryConnectionStatuses = ['Pending', 'Connected', 'Failed', 'Disconnected'] as const
export const pullRequestStates = ['Open', 'Closed', 'Merged'] as const
export const attendanceStatuses = ['CheckedIn', 'Present', 'Late', 'EarlyDeparture', 'LateAndEarlyDeparture'] as const
export const timeEntrySources = ['Timer', 'Manual'] as const
export const timesheetStatuses = ['Draft', 'Submitted', 'Approved', 'Rejected'] as const
export const timesheetPeriods = ['Daily', 'Weekly', 'Monthly'] as const
export const ticketCategories = ['Hardware', 'Software', 'Network', 'Internet', 'Server', 'Security', 'Other'] as const
export const ticketStatuses = ['Open', 'Assigned', 'InProgress', 'WaitingForInformation', 'Resolved', 'Closed'] as const
export const ticketHistoryActions = [
  'Created', 'Assigned', 'Reassigned', 'PriorityChanged', 'StatusChanged', 'CommentAdded', 'AttachmentAdded', 'SlaBreached', 'Updated',
] as const
export const assetTypes = ['Router', 'Switch', 'Server', 'Computer', 'Laptop', 'Printer', 'AccessPoint', 'Firewall', 'Other'] as const
export const assetStatuses = ['InStock', 'InUse', 'UnderMaintenance', 'Retired', 'Lost'] as const
export const maintenanceTypes = ['Maintenance', 'Repair', 'Inspection'] as const
export const maintenanceStatuses = ['Scheduled', 'InProgress', 'Completed', 'Cancelled'] as const
export const assetHistoryActions = [
  'Registered', 'Updated', 'Assigned', 'Transferred', 'Unassigned', 'MaintenanceScheduled', 'MaintenanceCompleted', 'StatusChanged', 'CredentialsUpdated',
] as const
export const meetingStatuses = ['Scheduled', 'Completed', 'Cancelled'] as const
export const participantResponses = ['Pending', 'Accepted', 'Declined', 'Tentative'] as const
export const actionItemStatuses = ['Open', 'Done', 'ConvertedToTask'] as const
export const leaveTypes = ['Annual', 'Sick', 'Emergency', 'Unpaid', 'Other'] as const
export const leaveStatuses = ['Pending', 'Approved', 'Rejected', 'Cancelled'] as const
export const attachmentOwnerTypes = ['Employee', 'Project', 'Task', 'Client', 'SupportTicket', 'Meeting', 'Asset'] as const
export const notificationTypes = [
  'TaskAssigned', 'TaskReassigned', 'DeadlineApproaching', 'TaskOverdue', 'TaskSubmittedForReview', 'TaskApproved', 'TaskRejected',
  'NewComment', 'Mention', 'ProjectAssignment', 'MeetingScheduled', 'MeetingUpdated', 'TicketAssigned', 'TicketUpdated', 'LeaveDecision',
  'TimesheetDecision', 'TaskReadyForTesting', 'TaskCompleted', 'LeaveRequested', 'TimesheetSubmitted', 'TicketSlaBreached', 'MeetingReminder', 'General',
] as const
export const reportKinds = [
  'EmployeePerformance', 'TaskCompletion', 'ProjectPerformance', 'Attendance', 'TimeTracking', 'DepartmentWorkload', 'SupportTickets', 'ItAssets',
] as const

export type EmploymentType = (typeof employmentTypes)[number]
export type EmploymentStatus = (typeof employmentStatuses)[number]
export type Priority = (typeof priorities)[number]
export type ClientStatus = (typeof clientStatuses)[number]
export type ContractStatus = (typeof contractStatuses)[number]
export type ProjectStatus = (typeof projectStatuses)[number]
export type WorkTaskStatus = (typeof taskStatuses)[number]
export type TaskHistoryAction = (typeof taskHistoryActions)[number]
export type ReviewStage = (typeof reviewStages)[number]
export type ReviewDecision = (typeof reviewDecisions)[number]
export type GitProvider = (typeof gitProviders)[number]
export type RepositoryConnectionStatus = (typeof repositoryConnectionStatuses)[number]
export type PullRequestState = (typeof pullRequestStates)[number]
export type AttendanceStatus = (typeof attendanceStatuses)[number]
export type TimeEntrySource = (typeof timeEntrySources)[number]
export type TimesheetStatus = (typeof timesheetStatuses)[number]
export type TimesheetPeriod = (typeof timesheetPeriods)[number]
export type TicketCategory = (typeof ticketCategories)[number]
export type TicketStatus = (typeof ticketStatuses)[number]
export type TicketHistoryAction = (typeof ticketHistoryActions)[number]
export type AssetType = (typeof assetTypes)[number]
export type AssetStatus = (typeof assetStatuses)[number]
export type MaintenanceType = (typeof maintenanceTypes)[number]
export type MaintenanceStatus = (typeof maintenanceStatuses)[number]
export type AssetHistoryAction = (typeof assetHistoryActions)[number]
export type MeetingStatus = (typeof meetingStatuses)[number]
export type ParticipantResponse = (typeof participantResponses)[number]
export type ActionItemStatus = (typeof actionItemStatuses)[number]
export type LeaveType = (typeof leaveTypes)[number]
export type LeaveStatus = (typeof leaveStatuses)[number]
export type AttachmentOwnerType = (typeof attachmentOwnerTypes)[number]
export type NotificationType = (typeof notificationTypes)[number]
export type ReportKind = (typeof reportKinds)[number]
