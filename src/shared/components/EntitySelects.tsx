import { useCallback, useMemo } from 'react'
import { EntityMultiSelect, EntitySelect, type EntityMultiSelectProps, type EntitySelectProps } from '@/shared/components/EntitySelect'
import { lookups } from '@/shared/services/lookups'

type SingleProps = Omit<EntitySelectProps, 'fetcher' | 'cacheKey'>
type MultiProps = Omit<EntityMultiSelectProps, 'fetcher' | 'cacheKey'>

export const EmployeeSelect = ({ filter, ...props }: SingleProps & { filter?: Record<string, string> }) => {
  const key = filter ? JSON.stringify(filter) : ''
  const stableFilter = useMemo<Record<string, string> | undefined>(() => (key ? (JSON.parse(key) as Record<string, string>) : undefined), [key])
  const fetcher = useCallback((search: string, signal?: AbortSignal) => lookups.employees(search, signal, stableFilter), [stableFilter])
  return <EntitySelect fetcher={fetcher} cacheKey={`employees${key}`} {...props} />
}

export const EmployeeMultiSelect = (props: MultiProps) => <EntityMultiSelect fetcher={lookups.employees} cacheKey="employees" {...props} />

export const DepartmentSelect = (props: SingleProps) => <EntitySelect fetcher={lookups.departments} cacheKey="departments" {...props} />

export const TeamSelect = ({ departmentId, ...props }: SingleProps & { departmentId?: string | null }) => {
  const fetcher = useCallback((search: string, signal?: AbortSignal) => lookups.teams(search, signal, departmentId ? { departmentId } : undefined), [departmentId])
  return <EntitySelect fetcher={fetcher} cacheKey={`teams${departmentId ?? ''}`} {...props} />
}

export const TeamMultiSelect = (props: MultiProps) => <EntityMultiSelect fetcher={lookups.teams} cacheKey="teams" {...props} />

export const ProjectSelect = (props: SingleProps) => <EntitySelect fetcher={lookups.projects} cacheKey="projects" {...props} />

export const ClientSelect = (props: SingleProps) => <EntitySelect fetcher={lookups.clients} cacheKey="clients" {...props} />

export const AssetSelect = (props: SingleProps) => <EntitySelect fetcher={lookups.assets} cacheKey="assets" {...props} />

export const TaskSelect = ({ projectId, ...props }: SingleProps & { projectId?: string | null }) => {
  const fetcher = useCallback((search: string, signal?: AbortSignal) => lookups.tasks(search, signal, projectId ? { projectId } : undefined), [projectId])
  return <EntitySelect fetcher={fetcher} cacheKey={`tasks${projectId ?? ''}`} {...props} />
}
