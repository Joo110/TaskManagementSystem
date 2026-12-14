import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/shared/components/Inputs'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils/cn'

export const SearchInput = ({ value, onChange, placeholder, className, delay = 350 }: { value: string; onChange: (value: string) => void; placeholder?: string; className?: string; delay?: number }) => {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(value)
  const debounced = useDebouncedValue(draft, delay)
  const latest = useRef({ value, onChange })
  latest.current = { value, onChange }
  useEffect(() => setDraft(value), [value])
  useEffect(() => {
    if (debounced !== latest.current.value) latest.current.onChange(debounced)
  }, [debounced])
  return (
    <div className={cn('w-full sm:max-w-xs', className)}>
      <Input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder ?? t('actions.search')}
        aria-label={placeholder ?? t('actions.search')}
        startIcon={<Search className="size-4" />}
        endAdornment={
          draft ? (
            <button type="button" onClick={() => setDraft('')} className="rounded p-1 text-subtle hover:text-foreground" aria-label={t('actions.clear')}>
              <X className="size-3.5" />
            </button>
          ) : undefined
        }
        className="[&::-webkit-search-cancel-button]:hidden"
      />
    </div>
  )
}
