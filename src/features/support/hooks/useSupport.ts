import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { supportService } from '@/features/support/services/supportService'
import type { CreateTicketRequest, TicketQuery, UpdateTicketRequest } from '@/features/support/types'
import type { Priority, TicketStatus } from '@/shared/constants/enums'

export const supportKeys = {
  list: (query: TicketQuery) => ['support', 'list', query] as const,
  detail: (id: string) => ['support', 'detail', id] as const,
  sub: (id: string, part: string) => ['support', 'detail', id, part] as const,
}

export const useTicketList = (query: TicketQuery, enabled = true) =>
  useQuery({ queryKey: supportKeys.list(query), queryFn: ({ signal }) => supportService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useTicket = (id: string | undefined) => useQuery({ queryKey: supportKeys.detail(id ?? ''), queryFn: ({ signal }) => supportService.get(id ?? '', signal), enabled: Boolean(id) })
export const useTicketComments = (id: string) => useQuery({ queryKey: supportKeys.sub(id, 'comments'), queryFn: ({ signal }) => supportService.comments(id, signal) })
export const useTicketHistory = (id: string) => useQuery({ queryKey: supportKeys.sub(id, 'history'), queryFn: ({ signal }) => supportService.history(id, signal) })

export const useSaveTicket = (id?: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  return useMutation({
    mutationFn: (request: CreateTicketRequest | UpdateTicketRequest) => (id ? supportService.update(id, request as UpdateTicketRequest) : supportService.create(request as CreateTicketRequest)),
    meta: { successMessage: id ? t('forms.updated') : t('forms.created'), silent: true },
    onSuccess: (ticket) => {
      queryClient.setQueryData(supportKeys.detail(ticket.id), ticket)
      return queryClient.invalidateQueries({ queryKey: ['support'] })
    },
  })
}

export const useTicketActions = (id: string) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('support')
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['support'] })
  return {
    assign: useMutation({ mutationFn: (technicianId: string) => supportService.assign(id, technicianId), meta: { successMessage: t('messages.assigned') }, onSuccess: invalidate }),
    priority: useMutation({ mutationFn: (priority: Priority) => supportService.changePriority(id, priority), meta: { successMessage: t('messages.priorityChanged') }, onSuccess: invalidate }),
    status: useMutation({ mutationFn: ({ status, notes }: { status: TicketStatus; notes: string | null }) => supportService.changeStatus(id, status, notes), meta: { successMessage: t('messages.statusChanged') }, onSuccess: invalidate }),
    comment: useMutation({ mutationFn: ({ content, isInternal }: { content: string; isInternal: boolean }) => supportService.addComment(id, content, isInternal), onSuccess: invalidate }),
  }
}
