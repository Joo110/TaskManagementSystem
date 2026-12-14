import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { WorkTaskStatus } from '@/shared/constants/enums'
import { cn } from '@/shared/utils/cn'

const steps: WorkTaskStatus[] = ['ToDo', 'InProgress', 'InReview', 'Testing', 'Completed']

export const WorkflowStepper = ({ status, statusBeforeBlock }: { status: WorkTaskStatus; statusBeforeBlock: WorkTaskStatus | null }) => {
  const { t } = useTranslation('enums')
  const effective = status === 'Blocked' ? (statusBeforeBlock ?? 'ToDo') : status
  const currentIndex = steps.indexOf(effective)
  const cancelled = status === 'Cancelled'
  return (
    <ol className="relative flex items-center gap-1 overflow-x-auto pb-1" aria-label={t(`WorkTaskStatus.${status}`)}>
      {steps.map((step, index) => {
        const done = !cancelled && (index < currentIndex || effective === 'Completed')
        const current = !cancelled && index === currentIndex && effective !== 'Completed'
        return (
          <li key={step} className="flex min-w-0 flex-1 items-center gap-1">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full text-2xs font-bold',
                  done && 'bg-success text-white dark:text-background',
                  current && (status === 'Blocked' ? 'bg-danger text-white dark:text-background' : 'bg-primary text-primary-foreground'),
                  !done && !current && 'bg-surface-3 text-subtle',
                )}
              >
                {done ? <Check className="size-4" /> : index + 1}
              </span>
              <span className={cn('truncate text-2xs font-medium whitespace-nowrap', current ? 'text-foreground' : 'text-muted')}>{t(`WorkTaskStatus.${step}`)}</span>
            </div>
            {index < steps.length - 1 && <span className={cn('mx-1 h-0.5 min-w-4 flex-1 rounded', done ? 'bg-success' : 'bg-border')} aria-hidden />}
          </li>
        )
      })}
    </ol>
  )
}
