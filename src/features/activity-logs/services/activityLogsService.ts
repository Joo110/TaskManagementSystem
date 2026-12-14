import { http } from '@/shared/services/http'
import type { PagedResult } from '@/shared/types/api'
import type { ActivityLog, ActivityLogQuery } from '@/features/activity-logs/types'

export const activityLogsService = {
  search: (query: ActivityLogQuery, signal?: AbortSignal) => http.get<PagedResult<ActivityLog>>('/api/activity-logs', { ...query }, signal),
}
