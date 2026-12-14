import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { activityLogsService } from '@/features/activity-logs/services/activityLogsService'
import type { ActivityLogQuery } from '@/features/activity-logs/types'

export const useActivityLogs = (query: ActivityLogQuery) =>
  useQuery({ queryKey: ['activity-logs', query], queryFn: ({ signal }) => activityLogsService.search(query, signal), placeholderData: keepPreviousData })
