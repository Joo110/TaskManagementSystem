import { useState } from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Ban, CheckCircle2, XCircle } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { CardSkeleton, DescriptionList, ErrorState } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { LeaveDecisionDialog } from '@/features/leave-requests/components/LeaveDecisionDialog'
import { LeaveBalancesCard } from '@/features/leave-requests/components/LeaveComponents'
import { useLeaveActions, useLeaveRequest } from '@/features/leave-requests/hooks/useLeaveRequests'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatDate, formatDateTime, formatNumber, todayDateOnly } from '@/shared/utils/format'

const LeaveRequestDetailsPage = () => {
  const { t } = useTranslation('leave')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const user = useCurrentUser()
  const { data: request, isLoading, error, refetch } = useLeaveRequest(id)
  const { cancel } = useLeaveActions()
  const [decision, setDecision] = useState<boolean | null>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !request) return <ErrorState error={error} onRetry={() => void refetch()} />
  const mine = request.employeeId === user?.employeeId
  const canDecide = can(Permissions.LeaveRequests.Approve) && !mine && request.status === 'Pending'
  const canCancel = mine && (request.status === 'Pending' || (request.status === 'Approved' && request.startDate > todayDateOnly()))
  const title = `${te(`LeaveType.${request.type}`)} · ${request.employeeName}`
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title={title}
        breadcrumbs={[{ label: t('title'), to: '/leave-requests' }, { label: title }]}
        meta={<StatusBadge type="LeaveStatus" value={request.status} />}
        actions={
          <>
            {canDecide && (
              <>
                <Button variant="success" icon={<CheckCircle2 className="size-4" />} onClick={() => setDecision(true)}>
                  {t('common:actions.approve')}
                </Button>
                <Button variant="outline" icon={<XCircle className="size-4" />} onClick={() => setDecision(false)}>
                  {t('common:actions.reject')}
                </Button>
              </>
            )}
            {canCancel && (
              <Button variant="ghost" icon={<Ban className="size-4" />} onClick={() => setConfirmCancel(true)} className="text-danger hover:bg-danger-soft">
                {t('cancelRequest')}
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title={t('details')} />
          <CardBody>
            <DescriptionList
              items={[
                { label: t('fields.employee'), value: request.employeeName },
                { label: t('fields.type'), value: te(`LeaveType.${request.type}`) },
                { label: t('fields.startDate'), value: formatDate(request.startDate, 'long') },
                { label: t('fields.endDate'), value: formatDate(request.endDate, 'long') },
                { label: t('fields.days'), value: <span className="num">{formatNumber(request.workingDays)}</span> },
                { label: t('fields.submittedAt'), value: formatDateTime(request.createdAt) },
                { label: t('fields.reason'), value: <span className="whitespace-pre-wrap">{request.reason}</span>, wide: true },
              ]}
            />
          </CardBody>
        </Card>
        <Card className="h-fit">
          <CardHeader title={t('review')} />
          <CardBody>
            {request.reviewerName ? (
              <DescriptionList
                columns={1}
                items={[
                  { label: t('fields.reviewer'), value: request.reviewerName },
                  { label: t('fields.reviewedAt'), value: formatDateTime(request.reviewedAt) },
                  { label: t('fields.feedback'), value: <span className="whitespace-pre-wrap">{request.managerFeedback ?? '—'}</span> },
                ]}
              />
            ) : (
              <p className="text-sm text-muted">{t('awaitingReview')}</p>
            )}
          </CardBody>
        </Card>
      </div>
      {(mine || can(Permissions.LeaveRequests.View) || can(Permissions.LeaveRequests.Approve)) && (
        <div className="mt-6">
          <LeaveBalancesCard employeeId={request.employeeId} canManage={false} />
        </div>
      )}
      <LeaveDecisionDialog request={decision === null ? null : request} approve={decision ?? true} onClose={() => setDecision(null)} />
      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => cancel.mutate(request.id, { onSuccess: () => setConfirmCancel(false) })}
        loading={cancel.isPending}
        title={t('cancelRequest')}
        description={t('cancelConfirm')}
        confirmLabel={t('cancelRequest')}
      />
    </div>
  )
}

export default LeaveRequestDetailsPage
