import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Ban, CheckCheck, CheckCircle2, ClipboardCheck, PlayCircle, RotateCcw, Send, ShieldCheck, Undo2, Unlock, XCircle } from 'lucide-react'
import { Button, type ButtonVariant } from '@/shared/components/Button'
import { TaskActionDialog, actionNeedsDialog, type DialogAction } from '@/features/tasks/components/TaskActionDialog'
import { useTaskWorkflow } from '@/features/tasks/hooks/useTasks'
import type { WorkflowCommand } from '@/features/tasks/services/tasksService'
import type { TaskAction, TaskDetails } from '@/features/tasks/types'

const order: TaskAction[] = ['start', 'submit-review', 'approve-review', 'approve-testing', 'complete', 'unblock', 'reject-review', 'reject-testing', 'move-to-todo', 'block', 'reopen', 'cancel']

const presentation: Partial<Record<TaskAction, { icon: typeof Send; variant: ButtonVariant }>> = {
  start: { icon: PlayCircle, variant: 'primary' },
  'submit-review': { icon: Send, variant: 'primary' },
  'approve-review': { icon: ShieldCheck, variant: 'success' },
  'approve-testing': { icon: ClipboardCheck, variant: 'success' },
  complete: { icon: CheckCheck, variant: 'success' },
  unblock: { icon: Unlock, variant: 'primary' },
  'reject-review': { icon: XCircle, variant: 'outline' },
  'reject-testing': { icon: XCircle, variant: 'outline' },
  'move-to-todo': { icon: Undo2, variant: 'outline' },
  block: { icon: Ban, variant: 'outline' },
  reopen: { icon: RotateCcw, variant: 'outline' },
  cancel: { icon: CheckCircle2, variant: 'ghost' },
}

export const TaskActionsBar = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const workflow = useTaskWorkflow()
  const [dialog, setDialog] = useState<DialogAction | null>(null)
  const actions = order.filter((action) => task.allowedActions.includes(action))
  if (actions.length === 0) return null
  const run = (command: WorkflowCommand) => workflow.mutate({ id: task.id, command }, { onSuccess: () => setDialog(null) })
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => {
          const config = presentation[action]
          const Icon = config?.icon ?? Send
          return (
            <Button
              key={action}
              size="sm"
              variant={config?.variant ?? 'outline'}
              icon={<Icon className="size-4" />}
              loading={workflow.isPending && workflow.variables?.command.action === action}
              disabled={workflow.isPending}
              onClick={() => (actionNeedsDialog(action) ? setDialog(action) : run({ action } as WorkflowCommand))}
              className={action === 'cancel' ? 'text-danger hover:bg-danger-soft hover:text-danger' : undefined}
            >
              {t(`actions.${action}`)}
            </Button>
          )
        })}
      </div>
      <TaskActionDialog action={dialog} taskLabel={`${task.key} · ${task.title}`} loading={workflow.isPending} onClose={() => setDialog(null)} onSubmit={run} />
    </>
  )
}
