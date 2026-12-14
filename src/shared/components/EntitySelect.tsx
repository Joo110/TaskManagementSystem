import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Popover } from '@/shared/components/Popover'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils/cn'
import type { LookupOption } from '@/shared/services/lookups'

type Fetcher = (search: string, signal?: AbortSignal) => Promise<LookupOption[]>

interface BaseProps {
  fetcher: Fetcher
  cacheKey: string
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  id?: string
  'aria-describedby'?: string
  excludeIds?: string[]
}

const useOptions = (fetcher: Fetcher, cacheKey: string, open: boolean, search: string) => {
  const debounced = useDebouncedValue(search, 300)
  return useQuery({
    queryKey: ['lookup', cacheKey, debounced],
    queryFn: ({ signal }) => fetcher(debounced, signal),
    enabled: open,
    staleTime: 60_000,
    meta: { silent: true },
  })
}

const OptionList = ({ options, loading, error, selected, onSelect, search, setSearch }: { options: LookupOption[]; loading: boolean; error: boolean; selected: Set<string>; onSelect: (option: LookupOption) => void; search: string; setSearch: (value: string) => void }) => {
  const { t } = useTranslation()
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => inputRef.current?.focus(), [])
  useEffect(() => setActive(0), [options])
  return (
    <div className="w-[min(22rem,calc(100vw-1.5rem))]">
      <div className="border-b border-border p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input
            ref={inputRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActive((value) => Math.min(value + 1, options.length - 1))
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActive((value) => Math.max(value - 1, 0))
              } else if (event.key === 'Enter' && options[active]) {
                event.preventDefault()
                onSelect(options[active])
              }
            }}
            placeholder={t('actions.search')}
            className="h-9 w-full rounded-lg border border-border bg-surface-2 ps-8 pe-2 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </div>
      <ul role="listbox" className="scrollbar-thin max-h-64 overflow-y-auto p-1">
        {loading && (
          <li className="flex items-center justify-center gap-2 py-6 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" /> {t('states.loading')}
          </li>
        )}
        {!loading && error && <li className="py-6 text-center text-sm text-danger">{t('errors:kinds.unknown')}</li>}
        {!loading && !error && options.length === 0 && <li className="py-6 text-center text-sm text-muted">{t('states.noResults')}</li>}
        {!loading &&
          options.map((option, index) => (
            <li key={option.id} role="option" aria-selected={selected.has(option.id)}>
              <button
                type="button"
                onMouseEnter={() => setActive(index)}
                onClick={() => onSelect(option)}
                className={cn('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start', index === active ? 'bg-surface-3' : '')}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{option.label}</span>
                  {option.description && <span className="block truncate text-2xs text-muted">{option.description}</span>}
                </span>
                {selected.has(option.id) && <Check className="size-4 shrink-0 text-primary" />}
              </button>
            </li>
          ))}
      </ul>
    </div>
  )
}

const triggerClass = (invalid?: boolean, disabled?: boolean) =>
  cn(
    'flex min-h-10 w-full items-center gap-2 rounded-[var(--radius-control)] border bg-surface px-3 text-start text-sm transition-colors',
    invalid ? 'border-danger' : 'border-border-strong',
    disabled ? 'cursor-not-allowed bg-surface-2 text-muted' : 'hover:border-subtle',
  )

export interface EntitySelectProps extends BaseProps {
  value: string | null
  onChange: (value: string | null, option: LookupOption | null) => void
  selectedLabel?: string | null
  clearable?: boolean
}

export const EntitySelect = ({ value, onChange, selectedLabel, clearable = true, fetcher, cacheKey, placeholder, disabled, invalid, id, excludeIds, ...aria }: EntitySelectProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [label, setLabel] = useState<string | null>(selectedLabel ?? null)
  useEffect(() => {
    if (selectedLabel) setLabel(selectedLabel)
  }, [selectedLabel])
  const { data, isFetching, isError } = useOptions(fetcher, cacheKey, open, search)
  const options = useMemo(() => (data ?? []).filter((option) => !excludeIds?.includes(option.id)), [data, excludeIds])
  const selected = useMemo(() => new Set(value ? [value] : []), [value])
  const shown = value ? (label ?? t('states.selected')) : null
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch('')
      }}
      align="start"
      anchor={
        <div className="relative">
          <button id={id} type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-invalid={invalid || undefined} aria-describedby={aria['aria-describedby']} onClick={() => setOpen((current) => !current)} className={triggerClass(invalid, disabled)}>
            <span className={cn('min-w-0 flex-1 truncate', !shown && 'text-subtle')}>{shown ?? placeholder ?? t('forms.selectPlaceholder')}</span>
            <ChevronDown className="size-4 shrink-0 text-subtle" />
          </button>
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={() => {
                onChange(null, null)
                setLabel(null)
              }}
              className="absolute end-8 top-1/2 -translate-y-1/2 rounded p-1 text-subtle hover:text-foreground"
              aria-label={t('actions.clear')}
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      }
    >
      <OptionList
        options={options}
        loading={isFetching && !data}
        error={isError}
        selected={selected}
        search={search}
        setSearch={setSearch}
        onSelect={(option) => {
          setLabel(option.label)
          onChange(option.id, option)
          setOpen(false)
          setSearch('')
        }}
      />
    </Popover>
  )
}

export interface EntityMultiSelectProps extends BaseProps {
  value: LookupOption[]
  onChange: (value: LookupOption[]) => void
  max?: number
}

export const EntityMultiSelect = ({ value, onChange, fetcher, cacheKey, placeholder, disabled, invalid, id, excludeIds, max, ...aria }: EntityMultiSelectProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { data, isFetching, isError } = useOptions(fetcher, cacheKey, open, search)
  const options = useMemo(() => (data ?? []).filter((option) => !excludeIds?.includes(option.id)), [data, excludeIds])
  const selected = useMemo(() => new Set(value.map((item) => item.id)), [value])
  const toggle = (option: LookupOption) => {
    if (selected.has(option.id)) onChange(value.filter((item) => item.id !== option.id))
    else if (!max || value.length < max) onChange([...value, option])
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch('')
      }}
      align="start"
      anchor={
        <div id={id} role="group" aria-invalid={invalid || undefined} aria-describedby={aria['aria-describedby']} className={cn(triggerClass(invalid, disabled), 'flex-wrap py-1.5')}>
          {value.map((item) => (
            <span key={item.id} className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary-soft py-0.5 ps-2 pe-1 text-2xs font-medium text-primary-soft-foreground">
              <span className="truncate">{item.label}</span>
              {!disabled && (
                <button type="button" onClick={() => toggle(item)} className="rounded p-0.5 hover:bg-primary/15" aria-label={`${t('actions.remove')} ${item.label}`}>
                  <X className="size-3" />
                </button>
              )}
            </span>
          ))}
          <button type="button" disabled={disabled} onClick={() => setOpen((current) => !current)} className="min-w-24 flex-1 py-0.5 text-start text-sm text-subtle">
            {value.length === 0 ? (placeholder ?? t('forms.selectPlaceholder')) : t('forms.addMore')}
          </button>
        </div>
      }
    >
      <OptionList options={options} loading={isFetching && !data} error={isError} selected={selected} search={search} setSearch={setSearch} onSelect={toggle} />
    </Popover>
  )
}
