import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { apiClient } from '@/shared/services/http'

export const useAttachmentBlob = (fileId: string | null, enabled = true) =>
  useQuery({
    queryKey: ['attachment-blob', fileId],
    enabled: Boolean(fileId) && enabled,
    staleTime: 10 * 60_000,
    meta: { silent: true },
    queryFn: async ({ signal }) => (await apiClient.get<Blob>(`/api/attachments/${fileId}/download`, { responseType: 'blob', signal })).data,
  })

export const useAttachmentObjectUrl = (fileId: string | null, enabled = true) => {
  const { data } = useAttachmentBlob(fileId, enabled)
  const url = useMemo(() => (data ? URL.createObjectURL(data) : null), [data])
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])
  return url
}
