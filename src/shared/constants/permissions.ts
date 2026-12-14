export const Permissions = {
  Employees: {
    View: 'Employees.View',
    ViewSensitive: 'Employees.ViewSensitive',
    Create: 'Employees.Create',
    Update: 'Employees.Update',
    Deactivate: 'Employees.Deactivate',
  },
  Departments: { View: 'Departments.View', Manage: 'Departments.Manage' },
  Teams: { View: 'Teams.View', Manage: 'Teams.Manage' },
  Clients: { View: 'Clients.View', Manage: 'Clients.Manage' },
  Projects: {
    View: 'Projects.View',
    ViewAll: 'Projects.ViewAll',
    Create: 'Projects.Create',
    Update: 'Projects.Update',
    Delete: 'Projects.Delete',
    AssignMembers: 'Projects.AssignMembers',
  },
  Tasks: {
    View: 'Tasks.View',
    ViewAll: 'Tasks.ViewAll',
    Create: 'Tasks.Create',
    Update: 'Tasks.Update',
    Assign: 'Tasks.Assign',
    Review: 'Tasks.Review',
    Test: 'Tasks.Test',
    Complete: 'Tasks.Complete',
  },
  Repositories: { View: 'Repositories.View', Manage: 'Repositories.Manage' },
  Attendance: { View: 'Attendance.View', Manage: 'Attendance.Manage' },
  TimeTracking: { View: 'TimeTracking.View', Approve: 'TimeTracking.Approve' },
  Support: { View: 'Support.View', Create: 'Support.Create', Assign: 'Support.Assign', Manage: 'Support.Manage' },
  Assets: { View: 'Assets.View', Manage: 'Assets.Manage', ViewCredentials: 'Assets.ViewCredentials' },
  Meetings: { View: 'Meetings.View', Manage: 'Meetings.Manage' },
  LeaveRequests: { View: 'LeaveRequests.View', Approve: 'LeaveRequests.Approve', ManageBalances: 'LeaveRequests.ManageBalances' },
  Roles: { View: 'Roles.View', Manage: 'Roles.Manage', AssignToUsers: 'Roles.AssignToUsers' },
  Users: { Manage: 'Users.Manage' },
  ActivityLogs: { View: 'ActivityLogs.View' },
  Dashboard: { View: 'Dashboard.View' },
  Reports: { View: 'Reports.View', Export: 'Reports.Export' },
} as const

type Leaves<T> = T extends string ? T : { [K in keyof T]: Leaves<T[K]> }[keyof T]

export type Permission = Leaves<typeof Permissions>
