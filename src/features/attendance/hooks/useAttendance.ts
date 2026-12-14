import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { attendanceService } from '@/features/attendance/services/attendanceService'
import type { AttendanceQuery, CorrectAttendanceRequest } from '@/features/attendance/types'

export const attendanceKeys = {
  today: ['attendance', 'today'] as const,
  list: (query: AttendanceQuery) => ['attendance', 'list', query] as const,
  daily: (date: string, departmentId?: string) => ['attendance', 'daily', date, departmentId] as const,
  monthly: (year: number, month: number, departmentId?: string) => ['attendance', 'monthly', year, month, departmentId] as const,
}

export const useTodayAttendance = (enabled = true) => useQuery({ queryKey: attendanceKeys.today, queryFn: ({ signal }) => attendanceService.today(signal), enabled, refetchOnWindowFocus: true })
export const useAttendanceList = (query: AttendanceQuery) => useQuery({ queryKey: attendanceKeys.list(query), queryFn: ({ signal }) => attendanceService.list(query, signal), placeholderData: keepPreviousData })
export const useDailyAttendance = (date: string, departmentId: string | undefined, enabled = true) =>
  useQuery({ queryKey: attendanceKeys.daily(date, departmentId), queryFn: ({ signal }) => attendanceService.daily(date, departmentId, signal), enabled })
export const useMonthlyAttendance = (year: number, month: number, departmentId: string | undefined, enabled = true) =>
  useQuery({ queryKey: attendanceKeys.monthly(year, month, departmentId), queryFn: ({ signal }) => attendanceService.monthly(year, month, departmentId, signal), enabled })

export const useAttendanceActions = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation('attendance')
  const invalidate = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['attendance'] }), queryClient.invalidateQueries({ queryKey: ['dashboard'] })])
  return {
    checkIn: useMutation({ mutationFn: (notes: string | null) => attendanceService.checkIn(notes), meta: { successMessage: t('messages.checkedIn') }, onSuccess: (record) => { queryClient.setQueryData(attendanceKeys.today, record); return invalidate() } }),
    checkOut: useMutation({ mutationFn: (notes: string | null) => attendanceService.checkOut(notes), meta: { successMessage: t('messages.checkedOut') }, onSuccess: (record) => { queryClient.setQueryData(attendanceKeys.today, record); return invalidate() } }),
    correct: useMutation({ mutationFn: ({ id, request }: { id: string; request: CorrectAttendanceRequest }) => attendanceService.correct(id, request), meta: { successMessage: t('messages.corrected') }, onSuccess: invalidate }),
  }
}
