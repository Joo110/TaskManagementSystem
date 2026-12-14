import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/utils/cn'

interface Position {
  top: number
  left: number
  minWidth: number
}

const place = (anchor: DOMRect, panel: { width: number; height: number }, align: 'start' | 'end', matchWidth: boolean): Position => {
  const rtl = document.documentElement.dir === 'rtl'
  const alignRight = (align === 'end') !== rtl
  const margin = 8
  const width = Math.max(panel.width, matchWidth ? anchor.width : 0)
  let left = alignRight ? anchor.right - width : anchor.left
  left = Math.min(Math.max(margin, left), window.innerWidth - width - margin)
  let top = anchor.bottom + 6
  if (top + panel.height > window.innerHeight - margin && anchor.top - panel.height - 6 > margin) top = anchor.top - panel.height - 6
  return { top, left, minWidth: matchWidth ? anchor.width : 0 }
}

export interface PopoverProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  anchor: ReactElement
  children: ReactNode
  align?: 'start' | 'end'
  matchWidth?: boolean
  className?: string
}

export const Popover = ({ open, onOpenChange, anchor, children, align = 'end', matchWidth = false, className }: PopoverProps) => {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Position | null>(null)

  const update = useCallback(() => {
    const anchorElement = anchorRef.current?.firstElementChild ?? anchorRef.current
    const panel = panelRef.current
    if (!anchorElement || !panel) return
    setPosition(place(anchorElement.getBoundingClientRect(), { width: panel.offsetWidth, height: panel.offsetHeight }, align, matchWidth))
  }, [align, matchWidth])

  useLayoutEffect(() => {
    if (open) update()
    else setPosition(null)
  }, [open, update])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) return
      onOpenChange(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false)
    }
    const onScroll = (event: Event) => {
      if (panelRef.current?.contains(event.target as Node)) return
      update()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open, onOpenChange, update])

  return (
    <>
      <span ref={anchorRef} className="contents">
        {anchor}
      </span>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{ top: position?.top ?? -9999, left: position?.left ?? -9999, minWidth: position?.minWidth || undefined }}
            className={cn('animate-pop-in fixed z-[60] rounded-xl border border-border bg-surface shadow-[var(--shadow-raised)]', className)}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  )
}

export interface MenuItem {
  key: string
  label: ReactNode
  icon?: ReactNode
  onSelect: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
  hidden?: boolean
  dividerBefore?: boolean
}

export const DropdownMenu = ({ trigger, items, align = 'end', header }: { trigger: (props: { open: boolean; toggle: () => void }) => ReactElement; items: MenuItem[]; align?: 'start' | 'end'; header?: ReactNode }) => {
  const [open, setOpen] = useState(false)
  const visible = items.filter((item) => !item.hidden)
  if (visible.length === 0 && !header) return null
  return (
    <Popover open={open} onOpenChange={setOpen} align={align} anchor={trigger({ open, toggle: () => setOpen((value) => !value) })} className="min-w-52 py-1.5">
      {header && <div className="border-b border-border px-3.5 pt-1 pb-2.5">{header}</div>}
      <div role="menu">
        {visible.map((item) => (
          <div key={item.key}>
            {item.dividerBefore && <div className="my-1.5 h-px bg-border" />}
            <button
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
              className={cn(
                'flex w-full items-center gap-2.5 px-3.5 py-2 text-start text-sm transition-colors disabled:opacity-50',
                item.tone === 'danger' ? 'text-danger hover:bg-danger-soft' : 'text-foreground hover:bg-surface-3',
              )}
            >
              {item.icon && <span className="flex size-4 items-center justify-center text-current opacity-80">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
            </button>
          </div>
        ))}
      </div>
    </Popover>
  )
}

export const Tooltip = ({ content, children, side = 'top' }: { content: ReactNode; children: ReactElement; side?: 'top' | 'inline-end' }) => {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const show = () => {
    const element = anchorRef.current?.firstElementChild
    if (element) setRect(element.getBoundingClientRect())
  }
  const hide = () => setRect(null)
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
  const style =
    rect === null
      ? undefined
      : side === 'top'
        ? { top: rect.top - 8, left: rect.left + rect.width / 2, transform: 'translate(-50%, -100%)' }
        : { top: rect.top + rect.height / 2, left: rtl ? rect.left - 10 : rect.right + 10, transform: rtl ? 'translate(-100%, -50%)' : 'translate(0, -50%)' }
  return (
    <span ref={anchorRef} className="contents" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      {rect &&
        createPortal(
          <span role="tooltip" style={style} className="animate-fade-in pointer-events-none fixed z-[70] max-w-64 rounded-md bg-foreground px-2.5 py-1.5 text-2xs font-medium text-background shadow-lg">
            {content}
          </span>,
          document.body,
        )}
    </span>
  )
}
