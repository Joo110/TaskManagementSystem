import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useToastStore, type ToastTone } from '@/shared/services/toast'
import { cn } from '@/shared/utils/cn'

const icons: Record<ToastTone, typeof Info> = { success: CheckCircle2, error: XCircle, info: Info, warning: TriangleAlert }
const tones: Record<ToastTone, string> = { success: 'text-success', error: 'text-danger', info: 'text-info', warning: 'text-warning' }

export const Toaster = () => {
  const { t } = useTranslation()
  const items = useToastStore((state) => state.items)
  const dismiss = useToastStore((state) => state.dismiss)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-3 z-[80] flex flex-col items-center gap-2 sm:inset-x-auto sm:end-5 sm:bottom-5 sm:w-96 sm:items-stretch">
      {items.map((item) => {
        const Icon = icons[item.tone]
        return (
          <div key={item.id} role={item.tone === 'error' ? 'alert' : 'status'} className="animate-pop-in pointer-events-auto flex w-full gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-[var(--shadow-raised)]">
            <Icon className={cn('mt-0.5 size-5 shrink-0', tones[item.tone])} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              {item.description && <p className="mt-0.5 text-sm break-words text-muted">{item.description}</p>}
              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick()
                    dismiss(item.id)
                  }}
                  className="mt-2 text-sm font-semibold text-primary hover:underline"
                >
                  {item.action.label}
                </button>
              )}
            </div>
            <button type="button" onClick={() => dismiss(item.id)} className="h-fit rounded p-0.5 text-subtle hover:text-foreground" aria-label={t('actions.close')}>
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
