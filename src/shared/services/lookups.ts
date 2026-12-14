import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'

export interface LookupOption {
  id: string
  label: string
  description?: string
}

const page = (search: string) => ({ search: search || undefined, pageSize: 20, pageNumber: 1 })

interface EmployeeLookup { id: string; fullName: string; jobTitle: string; employeeNumber: string; isActive: boolean }
interface NamedLookup { id: string; name: string; isActive?: boolean }
interface TeamLookup { id: string; name: string; departmentName: string; isActive: boolean }
interface ProjectLookup { id: string; name: string; code: string }
interface ClientLookup { id: string; companyName: string; industry: string | null }
interface TaskLookup { id: string; key: string; title: string; projectName: string }
interface AssetLookup { id: string; name: string; type: string; serialNumber: string | null }

export const lookups = {
  employees: async (search: string, signal?: AbortSignal, extra?: Record<string, string>): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<EmployeeLookup>>('/api/employees', { ...page(search), isActive: 'true', sortBy: 'fullName', ...extra }, signal)
    return result.items.map((item) => ({ id: item.id, label: item.fullName, description: `${item.employeeNumber} · ${item.jobTitle}` }))
  },
  departments: async (search: string, signal?: AbortSignal): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<NamedLookup>>('/api/departments', { ...page(search), isActive: 'true' }, signal)
    return result.items.map((item) => ({ id: item.id, label: item.name }))
  },
  teams: async (search: string, signal?: AbortSignal, extra?: Record<string, string>): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<TeamLookup>>('/api/teams', { ...page(search), isActive: 'true', ...extra }, signal)
    return result.items.map((item) => ({ id: item.id, label: item.name, description: item.departmentName }))
  },
  projects: async (search: string, signal?: AbortSignal): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<ProjectLookup>>('/api/projects', page(search), signal)
    return result.items.map((item) => ({ id: item.id, label: item.name, description: item.code }))
  },
  clients: async (search: string, signal?: AbortSignal): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<ClientLookup>>('/api/clients', page(search), signal)
    return result.items.map((item) => ({ id: item.id, label: item.companyName, description: item.industry ?? undefined }))
  },
  tasks: async (search: string, signal?: AbortSignal, extra?: Record<string, string>): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<TaskLookup>>('/api/tasks', { ...page(search), ...extra }, signal)
    return result.items.map((item) => ({ id: item.id, label: `${item.key} · ${item.title}`, description: item.projectName }))
  },
  assets: async (search: string, signal?: AbortSignal): Promise<LookupOption[]> => {
    const result = await http.get<PagedResult<AssetLookup>>('/api/assets', page(search), signal)
    return result.items.map((item) => ({ id: item.id, label: item.name, description: item.serialNumber ?? item.type }))
  },
}
