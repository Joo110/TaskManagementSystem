import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'

export const Spinner = ({ className, label }: { className?: string; label?: string }) => {
  const { t } = useTranslation()
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-muted', className)}>
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span className="sr-only">{label ?? t('states.loading')}</span>
    </span>
  )
}

export const PageSpinner = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <Spinner className="text-primary" />
  </div>
)
