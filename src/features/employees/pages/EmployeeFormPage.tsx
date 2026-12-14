import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { EmployeeForm } from '@/features/employees/components/EmployeeForm'
import { useEmployee, useSaveEmployee } from '@/features/employees/hooks/useEmployees'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'

const EmployeeFormPage = () => {
  const { t } = useTranslation('employees')
  const { id } = useParams()
  const navigate = useNavigate()
  const canViewSensitive = useCan(Permissions.Employees.ViewSensitive)
  const { data: employee, isLoading, error, refetch } = useEmployee(id)
  const save = useSaveEmployee(id)
  const title = id ? t('editTitle') : t('createTitle')

  const onSubmit = async (request: Parameters<typeof save.mutateAsync>[0]) => {
    try {
      const saved = await save.mutateAsync(request)
      navigate(`/employees/${saved.id}`)
    } catch (submitError) {
      if (!isApiError(submitError) || submitError.kind !== 'validation' || Object.keys(submitError.fieldErrors).length === 0) {
        const { title: errorTitle, description } = describeError(submitError)
        toast.error(errorTitle, description)
      }
      throw submitError
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={title}
        description={id ? employee?.fullName : t('createSubtitle')}
        breadcrumbs={[{ label: t('title'), to: '/employees' }, ...(employee ? [{ label: employee.fullName, to: `/employees/${employee.id}` }] : []), { label: title }]}
      />
      {id && isLoading ? (
        <CardSkeleton rows={8} />
      ) : id && error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <EmployeeForm employee={employee} submitting={save.isPending} onSubmit={onSubmit} onCancel={() => navigate(id ? `/employees/${id}` : '/employees')} canViewSensitive={canViewSensitive} />
      )}
    </div>
  )
}

export default EmployeeFormPage
