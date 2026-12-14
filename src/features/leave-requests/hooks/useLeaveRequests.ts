import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { leaveRequestsService } from '@/features/leave-requests/services/leaveRequestsService'
import type { LeaveRequestQuery, SubmitLeaveRequest } from '@/features/leave-requests/types'
import type { LeaveType } from '@/shared/constants/enums'

export const leaveKeys = {
  list: (query: LeaveRequestQuery) => ['leave-requests', 'list', query] as const,
  detail: (id: string) => ['leave-requests', 'detail', id] as const,
  balances: (employeeId: string, year: number) => ['leave-requests', 'balances', employeeId, year] as const,
}

export const useLeaveRequestList = (query: LeaveRequestQuery, enabled = true) =>
  useQuery({ queryKey: leaveKeys.list(query), queryFn: ({ signal }) => leaveRequestsService.list(query, signal), placeholderData: keepPreviousData, enabled })
export const useLeaveRequest = (id: string) => useQuery({ queryKey: leaveKeys.detail(id), queryFn: ({ signal }) => leaveRequestsService.get(id, signal) })
export const useLeaveBalances = (employeeId: string | null | undefined, year: number) =>
  useQuery({ queryKey: leaveKeys.balances(employeeId ?? '', year), queryFn: ({ signal }) => leaveRequestsService.balances(employeeId ?? '', year, signal), enabled: Boolean(employeeId) })

export const useLeaveActions = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('leave')
  const invalidate = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['leave-requests'] }), queryClient.invalidateQueries({ queryKey: ['attendance'] })])
  return {
    submit: useMutation({ mutationFn: (request: SubmitLeaveRequest) => leaveRequestsService.submit(request), meta: { successMessage: t('messages.submitted'), silent: true }, onSuccess: invalidate }),
    approve: useMutation({ mutationFn: ({ id, feedback }: { id: string; feedback: string | null }) => leaveRequestsService.approve(id, feedback), meta: { successMessage: t('messages.approved') }, onSuccess: invalidate }),
    reject: useMutation({ mutationFn: ({ id, feedback }: { id: string; feedback: string }) => leaveRequestsService.reject(id, feedback), meta: { successMessage: t('messages.rejected') }, onSuccess: invalidate }),
    cancel: useMutation({ mutationFn: (id: string) => leaveRequestsService.cancel(id), meta: { successMessage: t('messages.cancelled') }, onSuccess: invalidate }),
    setBalance: useMutation({
      mutationFn: ({ employeeId, year, type, entitledDays }: { employeeId: string; year: number; type: LeaveType; entitledDays: number }) => leaveRequestsService.setBalance(employeeId, year, type, entitledDays),
      meta: { successMessage: t('messages.balanceSaved') },
      onSuccess: invalidate,
    }),
  }
}
