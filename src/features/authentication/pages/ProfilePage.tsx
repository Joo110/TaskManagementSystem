import { useTranslation } from 'react-i18next'
import { CalendarCheck, CheckSquare, Clock, Info, KeyRound, Plane, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { Avatar } from '@/shared/components/Avatar'
import { CardSkeleton, DescriptionList, ErrorState } from '@/shared/components/Feedback'
import { EmployeeHeader } from '@/features/employees/components/EmployeeHeader'
import { EmployeeAttendanceTab, EmployeeWorkloadCards } from '@/features/employees/components/EmployeeTabs'
import { useEmployee } from '@/features/employees/hooks/useEmployees'
import { LeaveBalancesCard } from '@/features/leave-requests/components/LeaveComponents'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatDate } from '@/shared/utils/format'

const ProfilePage = () => {
  const { t } = useTranslation('settings')
  const user = useCurrentUser()
  const { can } = usePermissions()
  const employeeId = user?.employeeId ?? undefined
  const canReadEmployee = can(Permissions.Employees.View)
  const { data: employee, isLoading, error, refetch } = useEmployee(canReadEmployee ? employeeId : undefined)
  if (!user) return null
  const quickLinks = [
    { to: '/tasks?scope=mine', icon: CheckSquare, label: t('profile.links.tasks'), show: can(Permissions.Tasks.View) },
    { to: '/attendance', icon: CalendarCheck, label: t('profile.links.attendance'), show: Boolean(employeeId) },
    { to: '/time?tab=weekly', icon: Clock, label: t('profile.links.timesheet'), show: Boolean(employeeId) },
    { to: '/leave-requests', icon: Plane, label: t('profile.links.leave'), show: Boolean(employeeId) },
    { to: '/settings', icon: KeyRound, label: t('profile.links.security'), show: true },
  ].filter((link) => link.show)
  return (
    <div>
      <PageHeader title={t('profile.title')} description={t('profile.subtitle')} />
      {employeeId && canReadEmployee ? (
        isLoading ? (
          <CardSkeleton rows={4} />
        ) : error || !employee ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmployeeHeader employee={employee} canEdit={can(Permissions.Employees.Update)} canDeactivate={false} canChangePhoto />
        )
      ) : (
        <Card className="mb-6">
          <CardBody className="flex items-center gap-4">
            <Avatar name={user.fullName ?? user.email} size="lg" />
            <div>
              <p className="text-lg font-semibold">{user.fullName ?? user.email}</p>
              <p className="text-sm text-muted" dir="ltr">{user.email}</p>
            </div>
          </CardBody>
        </Card>
      )}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {employee && (
            <Card>
              <CardHeader title={t('profile.job')} />
              <CardBody>
                <DescriptionList
                  items={[
                    { label: t('profile.department'), value: employee.departmentName ?? '—' },
                    { label: t('profile.team'), value: employee.teamName ?? '—' },
                    { label: t('profile.manager'), value: employee.managerName ?? '—' },
                    { label: t('profile.joined'), value: formatDate(employee.joiningDate, 'long') },
                  ]}
                />
              </CardBody>
            </Card>
          )}
          {employeeId && <EmployeeWorkloadCards employeeId={employeeId} />}
          {employeeId && <EmployeeAttendanceTab employeeId={employeeId} />}
          {employeeId && <LeaveBalancesCard employeeId={employeeId} canManage={false} />}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={t('profile.quickLinks')} />
            <CardBody className="grid gap-2">
              {quickLinks.map((link) => (
                <ButtonLink key={link.to} to={link.to} variant="ghost" className="justify-start" icon={<link.icon className="size-4" />}>
                  {link.label}
                </ButtonLink>
              ))}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title={t('profile.access')} icon={<ShieldCheck className="size-4" />} />
            <CardBody className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {user.roles.map((role) => (
                  <Badge key={role} tone="primary">
                    {role}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-muted">{t('profile.permissionsCount', { count: user.permissions.length })}</p>
            </CardBody>
          </Card>
          {!can(Permissions.Employees.Update) && (
            <Card>
              <CardBody className="flex gap-3">
                <Info className="mt-0.5 size-5 shrink-0 text-info" />
                <p className="text-sm text-muted">{t('profile.editNote')}</p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
