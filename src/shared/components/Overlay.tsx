import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { Button } from '@/shared/components/Button'

const focusableSelector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

let openOverlays = 0

const useOverlayBehavior = (open: boolean, onClose: () => void, panel: RefObject<HTMLDivElement | null>) => {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    openOverlays += 1
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => {
      const root = panel.current
      if (!root) return
      const autofocus = root.querySelector<HTMLElement>('[data-autofocus]')
      const first = autofocus ?? root.querySelector<HTMLElement>(focusableSelector)
      ;(first ?? root).focus()
    })
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeRef.current()
      }
      if (event.key === 'Tab' && panel.current) {
        const items = [...panel.current.querySelectorAll<HTMLElement>(focusableSelector)].filter((element) => element.offsetParent !== null)
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      openOverlays -= 1
      if (openOverlays === 0) document.body.style.overflow = ''
      previouslyFocused?.focus?.()
    }
  }, [open, panel])
}

const dialogSizes = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl', xl: 'sm:max-w-5xl' }

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: keyof typeof dialogSizes
  dismissible?: boolean
}

export const Dialog = ({ open, onClose, title, description, children, footer, size = 'md', dismissible = true }: DialogProps) => {
  const { t } = useTranslation()
  const panel = useRef<HTMLDivElement>(null)
  const close = () => {
    if (dismissible) onClose()
  }
  useOverlayBehavior(open, close, panel)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="animate-fade-in absolute inset-0 bg-overlay backdrop-blur-[2px]" onClick={close} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        tabIndex={-1}
        className={cn(
          'animate-pop-in relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-[var(--shadow-overlay)] focus:outline-none sm:rounded-2xl',
          dialogSizes[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id="dialog-title" className="text-lg font-semibold">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {dismissible && (
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t('actions.close')} className="-me-2">
              <X className="size-5" />
            </Button>
          )}
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-surface-2 px-5 py-3.5 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
  side?: 'start' | 'end'
  widthClass?: string
}

export const Drawer = ({ open, onClose, title, children, footer, side = 'end', widthClass = 'max-w-md' }: DrawerProps) => {
  const { t } = useTranslation()
  const panel = useRef<HTMLDivElement>(null)
  useOverlayBehavior(open, onClose, panel)
  if (!open) return null
  const rtl = document.documentElement.dir === 'rtl'
  const fromRight = (side === 'end') !== rtl
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div className="animate-fade-in absolute inset-0 bg-overlay" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
        style={{ ['--drawer-from' as string]: fromRight ? '100%' : '-100%' }}
        className={cn(
          'animate-drawer absolute inset-y-0 flex w-full flex-col border-border bg-surface shadow-[var(--shadow-overlay)] focus:outline-none',
          widthClass,
          fromRight ? 'right-0 border-l' : 'left-0 border-r',
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t('actions.close')}>
            <X className="size-5" />
          </Button>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-2 px-5 py-3.5">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: ReactNode
  description?: ReactNode
  confirmLabel?: string
  tone?: 'danger' | 'primary'
  loading?: boolean
  children?: ReactNode
  confirmDisabled?: boolean
}

export const ConfirmDialog = ({ open, onClose, onConfirm, title, description, confirmLabel, tone = 'danger', loading, children, confirmDisabled }: ConfirmDialogProps) => {
  const { t } = useTranslation()
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      dismissible={!loading}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {t('actions.cancel')}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading} disabled={confirmDisabled}>
            {confirmLabel ?? t('actions.confirm')}
          </Button>
        </>
      }
    >
      {description && <p className="text-sm leading-relaxed text-muted">{description}</p>}
      {children && <div className={description ? 'mt-4' : ''}>{children}</div>}
    </Dialog>
  )
}
