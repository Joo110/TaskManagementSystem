import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Textarea } from '@/shared/components/Inputs'
import { useLeaveActions } from '@/features/leave-requests/hooks/useLeaveRequests'
import type { LeaveRequest } from '@/features/leave-requests/types'
import { formatDate } from '@/shared/utils/format'

export const LeaveDecisionDialog = ({ request, approve, onClose }: { request: LeaveRequest | null; approve: boolean; onClose: () => void }) => {
  const { t } = useTranslation('leave')
  const { t: te } = useTranslation('enums')
  const actions = useLeaveActions()
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    setFeedback('')
    setError(null)
  }, [request, approve])
  if (!request) return null
  const mutation = approve ? actions.approve : actions.reject
  const submit = () => {
    const value = feedback.trim()
    if (!approve && !value) {
      setError(t('validation:required'))
      return
    }
    if (approve) actions.approve.mutate({ id: request.id, feedback: value || null }, { onSuccess: onClose })
    else actions.reject.mutate({ id: request.id, feedback: value }, { onSuccess: onClose })
  }
  return (
    <Dialog
      open
      onClose={onClose}
      title={approve ? t('decision.approveTitle') : t('decision.rejectTitle')}
      description={t('decision.summary', { name: request.employeeName, type: te(`LeaveType.${request.type}`), from: formatDate(request.startDate), to: formatDate(request.endDate), days: request.workingDays })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button variant={approve ? 'success' : 'danger'} loading={mutation.isPending} onClick={submit}>
            {approve ? t('common:actions.approve') : t('common:actions.reject')}
          </Button>
        </>
      }
    >
      <FormField label={t('decision.feedback')} required={!approve} error={error ?? undefined} hint={approve ? t('decision.approveHint') : t('decision.rejectHint')}>
        <Textarea data-autofocus rows={4} value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} />
      </FormField>
    </Dialog>
  )
}
