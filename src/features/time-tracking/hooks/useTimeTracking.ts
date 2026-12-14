import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { timeTrackingService } from '@/features/time-tracking/services/timeTrackingService'
import type { ManualTimeEntryRequest, TimeEntryQuery, TimesheetQuery } from '@/features/time-tracking/types'

export const timeKeys = {
  timer: ['time', 'timer'] as const,
  entries: (query: TimeEntryQuery) => ['time', 'entries', query] as const,
  weekly: (employeeId: string, weekStart: string) => ['timesheets', 'weekly', employeeId, weekStart] as const,
  timesheets: (query: TimesheetQuery) => ['timesheets', 'list', query] as const,
}

export const useActiveTimer = (enabled = true) =>
  useQuery({ queryKey: timeKeys.timer, queryFn: ({ signal }) => timeTrackingService.activeTimer(signal), enabled, refetchOnWindowFocus: true, staleTime: 15_000 })
export const useTimeEntries = (query: TimeEntryQuery) => useQuery({ queryKey: timeKeys.entries(query), queryFn: ({ signal }) => timeTrackingService.entries(query, signal), placeholderData: keepPreviousData })
export const useWeeklyTimesheet = (employeeId: string | null | undefined, weekStart: string) =>
  useQuery({ queryKey: timeKeys.weekly(employeeId ?? '', weekStart), queryFn: ({ signal }) => timeTrackingService.weeklyTimesheet(employeeId ?? '', weekStart, signal), enabled: Boolean(employeeId) })
export const useTimesheets = (query: TimesheetQuery, enabled = true) =>
  useQuery({ queryKey: timeKeys.timesheets(query), queryFn: ({ signal }) => timeTrackingService.timesheets(query, signal), placeholderData: keepPreviousData, enabled })

const useInvalidateTime = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['time'] }),
      queryClient.invalidateQueries({ queryKey: ['timesheets'] }),
      queryClient.invalidateQueries({ queryKey: ['tasks'] }),
      queryClient.invalidateQueries({ queryKey: ['employees'] }),
    ])
}

export const useTimerActions = () => {
  const invalidate = useInvalidateTime()
  const queryClient = useQueryClient()
  const { t } = useTranslation('time')
  return {
    start: useMutation({
      mutationFn: ({ taskId, description }: { taskId: string; description: string | null }) => timeTrackingService.startTimer(taskId, description),
      meta: { successMessage: t('messages.timerStarted') },
      onSuccess: (entry) => {
        queryClient.setQueryData(timeKeys.timer, entry)
        return invalidate()
      },
    }),
    stop: useMutation({
      mutationFn: () => timeTrackingService.stopTimer(),
      meta: { successMessage: t('messages.timerStopped') },
      onSuccess: () => {
        queryClient.setQueryData(timeKeys.timer, null)
        return invalidate()
      },
    }),
  }
}

export const useTimeEntryActions = () => {
  const invalidate = useInvalidateTime()
  const { t } = useTranslation()
  return {
    save: useMutation({
      mutationFn: ({ id, request }: { id?: string; request: ManualTimeEntryRequest }) => (id ? timeTrackingService.updateEntry(id, request) : timeTrackingService.createEntry(request)),
      meta: { successMessage: t('forms.saved') },
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (id: string) => timeTrackingService.deleteEntry(id), meta: { successMessage: t('forms.deleted') }, onSuccess: invalidate }),
  }
}

export const useTimesheetActions = () => {
  const invalidate = useInvalidateTime()
  const { t } = useTranslation('time')
  return {
    submit: useMutation({ mutationFn: (weekStart: string) => timeTrackingService.submitTimesheet(weekStart), meta: { successMessage: t('messages.submitted') }, onSuccess: invalidate }),
    approve: useMutation({ mutationFn: ({ id, feedback }: { id: string; feedback: string | null }) => timeTrackingService.approveTimesheet(id, feedback), meta: { successMessage: t('messages.approved') }, onSuccess: invalidate }),
    reject: useMutation({ mutationFn: ({ id, feedback }: { id: string; feedback: string | null }) => timeTrackingService.rejectTimesheet(id, feedback), meta: { successMessage: t('messages.rejected') }, onSuccess: invalidate }),
  }
}
