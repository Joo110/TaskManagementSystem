import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Checkbox, Radio, Textarea } from '@/shared/components/Inputs'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import type { WorkflowCommand } from '@/features/tasks/services/tasksService'

export type DialogAction = 'submit-review' | 'approve-review' | 'reject-review' | 'approve-testing' | 'reject-testing' | 'block' | 'cancel' | 'complete' | 'reopen'

const requiresText: DialogAction[] = ['reject-review', 'reject-testing', 'block', 'cancel']
const destructive: DialogAction[] = ['reject-review', 'reject-testing', 'cancel', 'block']

export const actionNeedsDialog = (action: string): action is DialogAction =>
  ['submit-review', 'approve-review', 'reject-review', 'approve-testing', 'reject-testing', 'block', 'cancel', 'complete', 'reopen'].includes(action)

export const TaskActionDialog = ({ action, taskLabel, loading, onClose, onSubmit }: { action: DialogAction | null; taskLabel: string; loading: boolean; onClose: () => void; onSubmit: (command: WorkflowCommand) => void }) => {
  const { t } = useTranslation('tasks')
  const canComplete = useCan(Permissions.Tasks.Complete)
  const [text, setText] = useState('')
  const [returnTo, setReturnTo] = useState<'InProgress' | 'ToDo'>('InProgress')
  const [completeTask, setCompleteTask] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    setText('')
    setReturnTo('InProgress')
    setCompleteTask(false)
    setError(null)
  }, [action])
  if (!action) return null
  const needsText = requiresText.includes(action)
  const maxLength = action === 'block' || action === 'cancel' ? 1000 : 4000
  const submit = () => {
    const value = text.trim()
    if (needsText && !value) {
      setError(t('validation:required'))
      return
    }
    if (value.length > maxLength) {
      setError(t('validation:maxLength', { max: maxLength }))
      return
    }
    const optional = value || null
    switch (action) {
      case 'submit-review':
        return onSubmit({ action, notes: optional })
      case 'approve-review':
        return onSubmit({ action, feedback: optional })
      case 'reject-review':
      case 'reject-testing':
        return onSubmit({ action, feedback: value, returnTo })
      case 'approve-testing':
        return onSubmit({ action, feedback: optional, completeTask })
      case 'block':
      case 'cancel':
        return onSubmit({ action, reason: value })
      case 'complete':
        return onSubmit({ action })
      case 'reopen':
        return onSubmit({ action })
    }
  }
  const textLabel = action === 'submit-review' ? t('dialog.notes') : action === 'block' || action === 'cancel' ? t('dialog.reason') : t('dialog.feedback')
  return (
    <Dialog
      open
      onClose={onClose}
      dismissible={!loading}
      title={t(`actions.${action}`)}
      description={t(`dialog.descriptions.${action}`, { task: taskLabel })}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {t('common:actions.cancel')}
          </Button>
          <Button variant={destructive.includes(action) ? 'danger' : 'primary'} onClick={submit} loading={loading}>
            {t(`actions.${action}`)}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {action !== 'complete' && action !== 'reopen' && (
          <FormField label={textLabel} required={needsText} error={error ?? undefined}>
            <Textarea data-autofocus rows={4} value={text} onChange={(event) => setText(event.target.value)} maxLength={maxLength} />
          </FormField>
        )}
        {(action === 'reject-review' || action === 'reject-testing') && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('dialog.returnTo')}</legend>
            <div className="flex flex-wrap gap-5">
              <Radio name="return-to" value="InProgress" checked={returnTo === 'InProgress'} onChange={() => setReturnTo('InProgress')} label={t('enums:WorkTaskStatus.InProgress')} />
              <Radio name="return-to" value="ToDo" checked={returnTo === 'ToDo'} onChange={() => setReturnTo('ToDo')} label={t('enums:WorkTaskStatus.ToDo')} />
            </div>
          </fieldset>
        )}
        {action === 'approve-testing' && canComplete && <Checkbox id="complete-task" checked={completeTask} onChange={(event) => setCompleteTask(event.target.checked)} label={t('dialog.completeNow')} description={t('dialog.completeNowHint')} />}
      </div>
    </Dialog>
  )
}
