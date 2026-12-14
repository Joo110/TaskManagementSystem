import {
  Activity, BarChart3, Bell, Briefcase, Building2, CalendarClock, CalendarDays, CheckSquare, Clock, FolderKanban, GitBranch,
  LayoutDashboard, LifeBuoy, Network, Settings, ShieldCheck, Users, UsersRound, Plane, type LucideIcon,
} from 'lucide-react'
import { Permissions, type Permission } from '@/shared/constants/permissions'

export interface NavItem {
  key: string
  to: string
  icon: LucideIcon
  anyOf?: Permission[]
}

export interface NavGroup {
  key: string
  items: NavItem[]
}

export const navigation: NavGroup[] = [
  {
    key: 'overview',
    items: [
      { key: 'dashboard', to: '/dashboard', icon: LayoutDashboard, anyOf: [Permissions.Dashboard.View] },
      { key: 'reports', to: '/reports', icon: BarChart3, anyOf: [Permissions.Reports.View] },
    ],
  },
  {
    key: 'organization',
    items: [
      { key: 'employees', to: '/employees', icon: Users, anyOf: [Permissions.Employees.View] },
      { key: 'departments', to: '/departments', icon: Building2, anyOf: [Permissions.Departments.View] },
      { key: 'teams', to: '/teams', icon: UsersRound, anyOf: [Permissions.Teams.View] },
      { key: 'roles', to: '/roles', icon: ShieldCheck, anyOf: [Permissions.Roles.View] },
    ],
  },
  {
    key: 'work',
    items: [
      { key: 'clients', to: '/clients', icon: Briefcase, anyOf: [Permissions.Clients.View] },
      { key: 'projects', to: '/projects', icon: FolderKanban, anyOf: [Permissions.Projects.View] },
      { key: 'tasks', to: '/tasks', icon: CheckSquare, anyOf: [Permissions.Tasks.View] },
      { key: 'repositories', to: '/repositories', icon: GitBranch, anyOf: [Permissions.Repositories.View] },
      { key: 'meetings', to: '/meetings', icon: CalendarDays, anyOf: [Permissions.Meetings.View] },
    ],
  },
  {
    key: 'people',
    items: [
      { key: 'attendance', to: '/attendance', icon: CalendarClock },
      { key: 'time', to: '/time', icon: Clock },
      { key: 'leave', to: '/leave-requests', icon: Plane },
    ],
  },
  {
    key: 'it',
    items: [
      { key: 'support', to: '/support', icon: LifeBuoy },
      { key: 'assets', to: '/assets', icon: Network },
    ],
  },
  {
    key: 'system',
    items: [
      { key: 'notifications', to: '/notifications', icon: Bell },
      { key: 'activity', to: '/activity-logs', icon: Activity, anyOf: [Permissions.ActivityLogs.View] },
      { key: 'settings', to: '/settings', icon: Settings },
    ],
  },
]

export const isNavItemAllowed = (item: NavItem, permissions: ReadonlySet<string>) => !item.anyOf || item.anyOf.some((permission) => permissions.has(permission))

export const homePathFor = (permissions: ReadonlySet<string>) => {
  if (permissions.has(Permissions.Dashboard.View)) return '/dashboard'
  if (permissions.has(Permissions.Tasks.View)) return '/tasks'
  return '/attendance'
}
