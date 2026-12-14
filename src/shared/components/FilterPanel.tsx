import { useState, type ReactNode } from 'react'
import { SlidersHorizontal, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { Drawer } from '@/shared/components/Overlay'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'

export interface FilterBarProps {
  search?: ReactNode
  filters?: ReactNode
  actions?: ReactNode
  activeCount?: number
  onReset?: () => void
}

export const FilterBar = ({ search, filters, actions, activeCount = 0, onReset }: FilterBarProps) => {
  const { t } = useTranslation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
      <div className="flex flex-1 items-center gap-2">
        {search}
        {filters && !isDesktop && (
          <Button variant="outline" onClick={() => setOpen(true)} icon={<SlidersHorizontal className="size-4" />}>
            {t('filters.title')}
            {activeCount > 0 && <span className="num rounded-full bg-primary px-1.5 text-2xs text-primary-foreground">{activeCount}</span>}
          </Button>
        )}
      </div>
      {filters && isDesktop && (
        <div className="flex flex-wrap items-center gap-2 [&>*]:w-44">
          {filters}
          {onReset && activeCount > 0 && (
            <Button variant="ghost" size="sm" onClick={onReset} icon={<RotateCcw className="size-3.5" />} className="!w-auto">
              {t('filters.reset')}
            </Button>
          )}
        </div>
      )}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      {filters && !isDesktop && (
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title={t('filters.title')}
          footer={
            <>
              {onReset && (
                <Button variant="outline" onClick={onReset}>
                  {t('filters.reset')}
                </Button>
              )}
              <Button onClick={() => setOpen(false)}>{t('filters.apply')}</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">{filters}</div>
        </Drawer>
      )}
    </div>
  )
}
