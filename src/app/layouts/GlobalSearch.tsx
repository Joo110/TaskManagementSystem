import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, CheckSquare, FolderKanban, Loader2, Search, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { lookups, type LookupOption } from '@/shared/services/lookups'
import { http } from '@/shared/services/http'
import { cn } from '@/shared/utils/cn'

interface ResultGroup {
  key: 'employees' | 'projects' | 'tasks' | 'clients'
  icon: typeof Users
  base: string
  items: LookupOption[]
}

const taskKeyPattern = /^[A-Za-z][A-Za-z0-9]*-\d+$/

export const GlobalSearch = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { t } = useTranslation('nav')
  const navigate = useNavigate()
  const { can } = usePermissions()
  const [term, setTerm] = useState('')
  const debounced = useDebouncedValue(term.trim(), 300)
  const [active, setActive] = useState(0)

  const { data, isFetching } = useQuery({
    queryKey: ['global-search', debounced],
    enabled: open && debounced.length >= 2,
    meta: { silent: true },
    queryFn: async ({ signal }) => {
      const tasks = async () => {
        if (!can(Permissions.Tasks.View)) return []
        if (taskKeyPattern.test(debounced)) {
          try {
            const task = await http.get<{ id: string; key: string; title: string; projectName: string }>(`/api/tasks/by-key/${encodeURIComponent(debounced.toUpperCase())}`, undefined, signal)
            return [{ id: task.id, label: `${task.key} · ${task.title}`, description: task.projectName }]
          } catch {
            return []
          }
        }
        return lookups.tasks(debounced, signal)
      }
      const settle = async (enabled: boolean, load: () => Promise<LookupOption[]>) => {
        if (!enabled) return []
        try {
          return (await load()).slice(0, 5)
        } catch {
          return []
        }
      }
      const [employees, projects, taskItems, clients] = await Promise.all([
        settle(can(Permissions.Employees.View), () => lookups.employees(debounced, signal)),
        settle(can(Permissions.Projects.View), () => lookups.projects(debounced, signal)),
        settle(true, tasks),
        settle(can(Permissions.Clients.View), () => lookups.clients(debounced, signal)),
      ])
      const groups: ResultGroup[] = [
        { key: 'tasks', icon: CheckSquare, base: '/tasks', items: taskItems },
        { key: 'projects', icon: FolderKanban, base: '/projects', items: projects },
        { key: 'employees', icon: Users, base: '/employees', items: employees },
        { key: 'clients', icon: Briefcase, base: '/clients', items: clients },
      ]
      return groups.filter((group) => group.items.length > 0)
    },
  })

  const flat = useMemo(() => (data ?? []).flatMap((group) => group.items.map((item) => ({ ...item, to: `${group.base}/${item.id}` }))), [data])
  useEffect(() => setActive(0), [data])
  useEffect(() => {
    if (!open) setTerm('')
  }, [open])

  const go = (to: string) => {
    onClose()
    navigate(to)
  }

  let index = -1
  return (
    <Dialog open={open} onClose={onClose} title={t('search.title')} size="md">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-subtle" />
        <input
          data-autofocus
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((value) => Math.min(value + 1, flat.length - 1))
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((value) => Math.max(value - 1, 0))
            } else if (event.key === 'Enter' && flat[active]) {
              event.preventDefault()
              go(flat[active].to)
            }
          }}
          placeholder={t('search.placeholder')}
          aria-label={t('search.placeholder')}
          className="h-12 w-full rounded-xl border border-border-strong bg-surface-2 ps-11 pe-10 text-base focus:border-primary focus:ring-3 focus:ring-ring focus:outline-none"
        />
        {isFetching && <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-subtle" />}
      </div>
      <div className="mt-4 min-h-24">
        {debounced.length < 2 ? (
          <p className="py-8 text-center text-sm text-muted">{t('search.hint')}</p>
        ) : data && data.length === 0 && !isFetching ? (
          <p className="py-8 text-center text-sm text-muted">{t('search.noResults')}</p>
        ) : (
          (data ?? []).map((group) => (
            <div key={group.key} className="mb-3">
              <p className="mb-1 px-2 text-2xs font-semibold text-subtle">{t(`items.${group.key}`)}</p>
              <ul>
                {group.items.map((item) => {
                  index += 1
                  const current = index
                  const Icon = group.icon
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(current)}
                        onClick={() => go(`${group.base}/${item.id}`)}
                        className={cn('flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start', active === current && 'bg-surface-3')}
                      >
                        <Icon className="size-4 shrink-0 text-subtle" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{item.label}</span>
                          {item.description && <span className="block truncate text-2xs text-muted">{item.description}</span>}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </div>
      <p className="mt-2 text-2xs text-subtle">{t('search.footer')}</p>
    </Dialog>
  )
}
