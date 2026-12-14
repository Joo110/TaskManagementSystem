import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clientsService } from '@/features/clients/services/clientsService'
import type { ClientQuery, SaveClientRequest, SaveContractRequest } from '@/features/clients/types'
import type { PageRequest } from '@/shared/types/api'

export const clientKeys = {
  all: ['clients'] as const,
  list: (query: ClientQuery) => ['clients', 'list', query] as const,
  detail: (id: string) => ['clients', 'detail', id] as const,
  sub: (id: string, part: string, args?: unknown) => ['clients', 'detail', id, part, args] as const,
}

export const useClientList = (query: ClientQuery) => useQuery({ queryKey: clientKeys.list(query), queryFn: ({ signal }) => clientsService.list(query, signal), placeholderData: keepPreviousData })
export const useClient = (id: string | undefined) => useQuery({ queryKey: clientKeys.detail(id ?? ''), queryFn: ({ signal }) => clientsService.get(id ?? '', signal), enabled: Boolean(id) })
export const useClientProjects = (id: string, enabled = true) => useQuery({ queryKey: clientKeys.sub(id, 'projects'), queryFn: ({ signal }) => clientsService.projects(id, signal), enabled })
export const useClientContracts = (id: string, enabled = true) => useQuery({ queryKey: clientKeys.sub(id, 'contracts'), queryFn: ({ signal }) => clientsService.contracts(id, signal), enabled })
export const useClientMeetings = (id: string, enabled = true) => useQuery({ queryKey: clientKeys.sub(id, 'meetings'), queryFn: ({ signal }) => clientsService.meetings(id, signal), enabled })
export const useClientNotes = (id: string, page: PageRequest, enabled = true) =>
  useQuery({ queryKey: clientKeys.sub(id, 'notes', page), queryFn: ({ signal }) => clientsService.notes(id, page, signal), enabled, placeholderData: keepPreviousData })

export const useSaveClient = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveClientRequest) => (id ? clientsService.update(id, request) : clientsService.create(request)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (client) => {
      queryClient.setQueryData(clientKeys.detail(client.id), client)
      return queryClient.invalidateQueries({ queryKey: ['clients', 'list'] })
    },
  })
}

export const useClientArchive = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('clients')
  return useMutation({
    mutationFn: (archive: boolean) => (archive ? clientsService.archive(id) : clientsService.restore(id)),
    meta: { successMessage: t('archiveChanged') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientKeys.all }),
  })
}

export const useSaveContract = (clientId: string, contractId?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: SaveContractRequest) => (contractId ? clientsService.updateContract(clientId, contractId, request) : clientsService.addContract(clientId, request)),
    meta: { successMessage: contractId ? t('forms.updated') : t('forms.created') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) }),
  })
}

export const useAddClientNote = (clientId: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('clients')
  return useMutation({
    mutationFn: (content: string) => clientsService.addNote(clientId, content),
    meta: { successMessage: t('notes.added') },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientKeys.sub(clientId, 'notes') }),
  })
}
