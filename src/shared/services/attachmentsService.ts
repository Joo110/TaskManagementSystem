import { http } from '@/shared/services/http'
import type { AttachmentOwnerType } from '@/shared/constants/enums'

export interface StoredFile {
  id: string
  ownerType: AttachmentOwnerType
  ownerId: string
  fileName: string
  contentType: string
  sizeBytes: number
  uploadedById: string
  uploadedByName: string
  uploadedAt: string
}

export const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.txt', '.csv', '.log', '.docx', '.xlsx', '.pptx', '.zip', '.json', '.md']
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024
export const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp']

export const extensionOf = (fileName: string) => {
  const index = fileName.lastIndexOf('.')
  return index >= 0 ? fileName.slice(index).toLowerCase() : ''
}

export const attachmentsService = {
  list: (ownerType: AttachmentOwnerType, ownerId: string) => http.get<StoredFile[]>(`/api/attachments/${ownerType}/${ownerId}`),
  upload: (ownerType: AttachmentOwnerType, ownerId: string, file: File, onProgress?: (percent: number) => void) =>
    http.upload<StoredFile>(`/api/attachments/${ownerType}/${ownerId}`, file, onProgress),
  download: (id: string) => http.download(`/api/attachments/${id}/download`),
  remove: (id: string) => http.delete(`/api/attachments/${id}`),
}
