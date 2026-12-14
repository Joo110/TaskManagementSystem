import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { Card, CardBody } from '@/shared/components/Card'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { EmployeeHeader } from '@/features/employees/components/EmployeeHeader'
import {
  EmployeeActivityTab, EmployeeAttendanceTab, EmployeeHistoryTab, EmployeeOverview, EmployeeProjectsTab, EmployeeTasksTab, EmployeeTimeTab, EmployeeWorkloadCards,
} from '@/features/employees/components/EmployeeTabs'
import { UserAccountPanel } from '@/features/roles/components/UserAccountPanel'
import { useEmployee } from '@/features/employees/hooks/useEmployees'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'

const EmployeeDetailsPage = () => {
  const { t } = useTranslation('employees')
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const currentUser = useCurrentUser()
  const { data: employee, isLoading, error, refetch } = useEmployee(id)
  const isSelf = currentUser?.employeeId === id
  const canManage = can(Permissions.Employees.Update)
  const tabs = [
    { key: 'overview', label: t('tabs.overview') },
    { key: 'projects', label: t('tabs.projects') },
    { key: 'tasks', label: t('tabs.tasks'), hidden: !can(Permissions.Tasks.View) },
    { key: 'workload', label: t('tabs.workload') },
    { key: 'history', label: t('tabs.history') },
    { key: 'activity', label: t('tabs.activity') },
    { key: 'attendance', label: t('tabs.attendance') },
    { key: 'time', label: t('tabs.time') },
    { key: 'documents', label: t('tabs.documents') },
    { key: 'account', label: t('tabs.account'), hidden: !can(Permissions.Users.Manage) && !can(Permissions.Roles.AssignToUsers) },
  ]
  const [tab, setTab] = useTabParam(tabs, 'overview')

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !employee) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div>
      <PageHeader title="" breadcrumbs={[{ label: t('title'), to: '/employees' }, { label: employee.fullName }]} />
      <div className="-mt-6">
        <EmployeeHeader employee={employee} canEdit={can(Permissions.Employees.Update)} canDeactivate={can(Permissions.Employees.Deactivate)} canChangePhoto={isSelf || canManage} />
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'overview' && <EmployeeOverview employee={employee} canViewSensitive={can(Permissions.Employees.ViewSensitive) || isSelf} />}
      {tab === 'projects' && <EmployeeProjectsTab employeeId={id} />}
      {tab === 'tasks' && <EmployeeTasksTab employeeId={id} />}
      {tab === 'workload' && <EmployeeWorkloadCards employeeId={id} />}
      {tab === 'history' && <EmployeeHistoryTab employeeId={id} />}
      {tab === 'activity' && <EmployeeActivityTab employeeId={id} />}
      {tab === 'attendance' && <EmployeeAttendanceTab employeeId={id} />}
      {tab === 'time' && <EmployeeTimeTab employeeId={id} />}
      {tab === 'documents' && (
        <Card>
          <CardBody>
            <AttachmentsPanel ownerType="Employee" ownerId={id} canUpload={isSelf || canManage} canManage={canManage} />
          </CardBody>
        </Card>
      )}
      {tab === 'account' && (
        <Card>
          <CardBody>
            <UserAccountPanel employeeId={id} hasUserAccount={employee.hasUserAccount} employeeActive={employee.isActive} />
          </CardBody>
        </Card>
      )}
    </div>
  )
}

export default EmployeeDetailsPage
