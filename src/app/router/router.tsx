import { createBrowserRouter, Outlet, type RouteObject } from 'react-router'
import { AuthBootstrap, HomeRedirect, PublicOnly, type RouteHandle } from '@/app/router/guards'
import { RouteErrorPage, NotFoundPage } from '@/app/router/StatusPages'
import { AppLayout } from '@/app/layouts/AppLayout'
import { AuthLayout } from '@/app/layouts/AuthLayout'
import { lazyPage } from '@/app/router/lazyPage'
import { Permissions } from '@/shared/constants/permissions'

const guarded = (handle: RouteHandle, children: RouteObject[]): RouteObject => ({ handle, children })

const appRoutes: RouteObject[] = [
  { index: true, element: <HomeRedirect /> },
  guarded({ anyOf: [Permissions.Dashboard.View] }, [{ path: 'dashboard', lazy: lazyPage(() => import('@/features/dashboard/pages/DashboardPage')) }]),
  guarded({ anyOf: [Permissions.Reports.View] }, [{ path: 'reports', lazy: lazyPage(() => import('@/features/reports/pages/ReportsPage')) }]),
  guarded({ anyOf: [Permissions.Employees.View] }, [
    { path: 'employees', lazy: lazyPage(() => import('@/features/employees/pages/EmployeesListPage')) },
    { path: 'employees/:id', lazy: lazyPage(() => import('@/features/employees/pages/EmployeeDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Employees.Create] }, [{ path: 'employees/new', lazy: lazyPage(() => import('@/features/employees/pages/EmployeeFormPage')) }]),
  guarded({ anyOf: [Permissions.Employees.Update] }, [{ path: 'employees/:id/edit', lazy: lazyPage(() => import('@/features/employees/pages/EmployeeFormPage')) }]),
  guarded({ anyOf: [Permissions.Departments.View] }, [
    { path: 'departments', lazy: lazyPage(() => import('@/features/departments/pages/DepartmentsListPage')) },
    { path: 'departments/:id', lazy: lazyPage(() => import('@/features/departments/pages/DepartmentDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Teams.View] }, [
    { path: 'teams', lazy: lazyPage(() => import('@/features/teams/pages/TeamsListPage')) },
    { path: 'teams/:id', lazy: lazyPage(() => import('@/features/teams/pages/TeamDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Roles.View] }, [
    { path: 'roles', lazy: lazyPage(() => import('@/features/roles/pages/RolesPage')) },
    { path: 'roles/:id', lazy: lazyPage(() => import('@/features/roles/pages/RoleEditorPage')) },
  ]),
  guarded({ anyOf: [Permissions.Roles.Manage] }, [{ path: 'roles/new', lazy: lazyPage(() => import('@/features/roles/pages/RoleEditorPage')) }]),
  guarded({ anyOf: [Permissions.Clients.View] }, [
    { path: 'clients', lazy: lazyPage(() => import('@/features/clients/pages/ClientsListPage')) },
    { path: 'clients/:id', lazy: lazyPage(() => import('@/features/clients/pages/ClientDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Clients.Manage] }, [
    { path: 'clients/new', lazy: lazyPage(() => import('@/features/clients/pages/ClientFormPage')) },
    { path: 'clients/:id/edit', lazy: lazyPage(() => import('@/features/clients/pages/ClientFormPage')) },
  ]),
  guarded({ anyOf: [Permissions.Projects.View] }, [
    { path: 'projects', lazy: lazyPage(() => import('@/features/projects/pages/ProjectsListPage')) },
    { path: 'projects/:id', lazy: lazyPage(() => import('@/features/projects/pages/ProjectDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Projects.Create] }, [{ path: 'projects/new', lazy: lazyPage(() => import('@/features/projects/pages/ProjectFormPage')) }]),
  guarded({ anyOf: [Permissions.Projects.Update] }, [{ path: 'projects/:id/edit', lazy: lazyPage(() => import('@/features/projects/pages/ProjectFormPage')) }]),
  guarded({ anyOf: [Permissions.Tasks.View] }, [
    { path: 'tasks', lazy: lazyPage(() => import('@/features/tasks/pages/TasksPage')) },
    { path: 'tasks/:id', lazy: lazyPage(() => import('@/features/tasks/pages/TaskDetailsPage')) },
    { path: 'tasks/:id/edit', lazy: lazyPage(() => import('@/features/tasks/pages/TaskFormPage')) },
  ]),
  guarded({ anyOf: [Permissions.Tasks.Create] }, [{ path: 'tasks/new', lazy: lazyPage(() => import('@/features/tasks/pages/TaskFormPage')) }]),
  guarded({ anyOf: [Permissions.Repositories.View] }, [
    { path: 'repositories', lazy: lazyPage(() => import('@/features/repositories/pages/RepositoriesListPage')) },
    { path: 'repositories/:id', lazy: lazyPage(() => import('@/features/repositories/pages/RepositoryDetailsPage')) },
  ]),
  guarded({ anyOf: [Permissions.Meetings.View] }, [
    { path: 'meetings', lazy: lazyPage(() => import('@/features/meetings/pages/MeetingsPage')) },
    { path: 'meetings/new', lazy: lazyPage(() => import('@/features/meetings/pages/MeetingFormPage')) },
    { path: 'meetings/:id', lazy: lazyPage(() => import('@/features/meetings/pages/MeetingDetailsPage')) },
    { path: 'meetings/:id/edit', lazy: lazyPage(() => import('@/features/meetings/pages/MeetingFormPage')) },
  ]),
  { path: 'attendance', lazy: lazyPage(() => import('@/features/attendance/pages/AttendancePage')) },
  { path: 'time', lazy: lazyPage(() => import('@/features/time-tracking/pages/TimeTrackingPage')) },
  { path: 'leave-requests', lazy: lazyPage(() => import('@/features/leave-requests/pages/LeaveRequestsPage')) },
  { path: 'leave-requests/:id', lazy: lazyPage(() => import('@/features/leave-requests/pages/LeaveRequestDetailsPage')) },
  { path: 'support', lazy: lazyPage(() => import('@/features/support/pages/SupportPage')) },
  { path: 'support/new', lazy: lazyPage(() => import('@/features/support/pages/TicketFormPage')) },
  { path: 'support/:id', lazy: lazyPage(() => import('@/features/support/pages/TicketDetailsPage')) },
  { path: 'support/:id/edit', lazy: lazyPage(() => import('@/features/support/pages/TicketFormPage')) },
  { path: 'assets', lazy: lazyPage(() => import('@/features/networking/pages/AssetsPage')) },
  guarded({ anyOf: [Permissions.Assets.Manage] }, [
    { path: 'assets/new', lazy: lazyPage(() => import('@/features/networking/pages/AssetFormPage')) },
    { path: 'assets/:id/edit', lazy: lazyPage(() => import('@/features/networking/pages/AssetFormPage')) },
  ]),
  { path: 'assets/:id', lazy: lazyPage(() => import('@/features/networking/pages/AssetDetailsPage')) },
  { path: 'notifications', lazy: lazyPage(() => import('@/features/notifications/pages/NotificationsPage')) },
  guarded({ anyOf: [Permissions.ActivityLogs.View] }, [{ path: 'activity-logs', lazy: lazyPage(() => import('@/features/activity-logs/pages/ActivityLogsPage')) }]),
  { path: 'profile', lazy: lazyPage(() => import('@/features/authentication/pages/ProfilePage')) },
  { path: 'settings', lazy: lazyPage(() => import('@/features/authentication/pages/SettingsPage')) },
  { path: '*', element: <NotFoundPage /> },
]

export const router = createBrowserRouter([
  {
    element: (
      <AuthBootstrap>
        <Outlet />
      </AuthBootstrap>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            element: <PublicOnly />,
            children: [
              { path: '/login', lazy: lazyPage(() => import('@/features/authentication/pages/LoginPage')) },
              { path: '/forgot-password', lazy: lazyPage(() => import('@/features/authentication/pages/ForgotPasswordPage')) },
            ],
          },
          { path: '/reset-password', lazy: lazyPage(() => import('@/features/authentication/pages/ResetPasswordPage')) },
        ],
      },
      { path: '/', element: <AppLayout />, children: appRoutes },
    ],
  },
])
