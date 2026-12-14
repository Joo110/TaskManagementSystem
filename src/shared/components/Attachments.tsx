import { useRef, useState, type DragEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, Eye, FileArchive, FileImage, FileSpreadsheet, FileText, Paperclip, Trash2, UploadCloud } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { ALLOWED_EXTENSIONS, attachmentsService, extensionOf, IMAGE_EXTENSIONS, MAX_FILE_SIZE_BYTES, type StoredFile } from '@/shared/services/attachmentsService'
import { saveBlob } from '@/shared/services/http'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { useAttachmentBlob, useAttachmentObjectUrl } from '@/shared/hooks/useAttachmentObjectUrl'
import { useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import type { AttachmentOwnerType } from '@/shared/constants/enums'
import { formatDateTime, formatFileSize } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

const iconFor = (fileName: string) => {
  const extension = extensionOf(fileName)
  if (IMAGE_EXTENSIONS.includes(extension)) return FileImage
  if (['.xlsx', '.csv'].includes(extension)) return FileSpreadsheet
  if (extension === '.zip') return FileArchive
  return FileText
}

const previewable = (file: StoredFile) => IMAGE_EXTENSIONS.includes(extensionOf(file.fileName)) || ['.pdf', '.txt', '.md', '.log', '.csv', '.json'].includes(extensionOf(file.fileName))

interface UploadProgress {
  name: string
  percent: number
}

export const FileDropZone = ({ onFiles, disabled, multiple = true }: { onFiles: (files: File[]) => void; disabled?: boolean; multiple?: boolean }) => {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!disabled) onFiles([...event.dataTransfer.files])
  }
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn('flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors', dragging ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface-2', disabled && 'opacity-60')}
    >
      <UploadCloud className="size-7 text-primary" aria-hidden />
      <p className="text-sm font-medium">{t('files.dropHint')}</p>
      <p className="text-2xs text-muted">{t('files.constraints', { size: formatFileSize(MAX_FILE_SIZE_BYTES), types: ALLOWED_EXTENSIONS.join(' ') })}</p>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => input.current?.click()}>
        {t('files.browse')}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        multiple={multiple}
        accept={ALLOWED_EXTENSIONS.join(',')}
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])])
          event.target.value = ''
        }}
      />
    </div>
  )
}

const TextPreview = ({ blob }: { blob: Blob }) => {
  const { data } = useQuery({ queryKey: ['blob-text', blob.size, blob.type], queryFn: () => blob.text(), staleTime: Infinity })
  return <pre className="scrollbar-thin max-h-[70vh] overflow-auto rounded-lg bg-surface-2 p-4 text-2xs leading-relaxed whitespace-pre-wrap" dir="ltr">{data ?? ''}</pre>
}

const PreviewDialog = ({ file, onClose }: { file: StoredFile; onClose: () => void }) => {
  const { t } = useTranslation()
  const url = useAttachmentObjectUrl(file.id)
  const { data: blob } = useAttachmentBlob(file.id)
  const extension = extensionOf(file.fileName)
  return (
    <Dialog open onClose={onClose} title={file.fileName} size="xl">
      {!url || !blob ? (
        <SkeletonLines lines={6} />
      ) : IMAGE_EXTENSIONS.includes(extension) ? (
        <img src={url} alt={file.fileName} className="mx-auto max-h-[70vh] rounded-lg object-contain" />
      ) : extension === '.pdf' ? (
        <iframe src={url} title={file.fileName} className="h-[70vh] w-full rounded-lg border border-border bg-white" />
      ) : (
        <TextPreview blob={blob} />
      )}
      <p className="mt-3 text-2xs text-muted">{t('files.previewNote')}</p>
    </Dialog>
  )
}

export interface AttachmentsPanelProps {
  ownerType: AttachmentOwnerType
  ownerId: string
  canUpload?: boolean
  canManage?: boolean
  title?: string
}

export const AttachmentsPanel = ({ ownerType, ownerId, canUpload = true, canManage = false }: AttachmentsPanelProps) => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const currentUser = useCurrentUser()
  const queryKey = ['attachments', ownerType, ownerId]
  const { data, isLoading, error, refetch } = useQuery({ queryKey, queryFn: () => attachmentsService.list(ownerType, ownerId) })
  const [uploads, setUploads] = useState<UploadProgress[]>([])
  const [preview, setPreview] = useState<StoredFile | null>(null)
  const [deleting, setDeleting] = useState<StoredFile | null>(null)

  const removeMutation = useMutation({
    mutationFn: (id: string) => attachmentsService.remove(id),
    meta: { successMessage: t('files.deleted') },
    onSuccess: () => {
      setDeleting(null)
      void queryClient.invalidateQueries({ queryKey })
    },
  })

  const upload = async (files: File[]) => {
    const accepted: File[] = []
    for (const file of files) {
      if (!ALLOWED_EXTENSIONS.includes(extensionOf(file.name))) toast.error(t('files.invalidType'), file.name)
      else if (file.size > MAX_FILE_SIZE_BYTES) toast.error(t('files.tooLarge', { size: formatFileSize(MAX_FILE_SIZE_BYTES) }), file.name)
      else if (file.size === 0) toast.error(t('files.empty'), file.name)
      else accepted.push(file)
    }
    for (const file of accepted) {
      setUploads((current) => [...current, { name: file.name, percent: 0 }])
      try {
        await attachmentsService.upload(ownerType, ownerId, file, (percent) =>
          setUploads((current) => current.map((item) => (item.name === file.name ? { ...item, percent } : item))),
        )
        toast.success(t('files.uploaded'), file.name)
      } catch (uploadError) {
        const { title, description } = describeError(uploadError)
        toast.error(title, description ?? file.name)
      } finally {
        setUploads((current) => current.filter((item) => item.name !== file.name))
      }
    }
    if (accepted.length > 0) void queryClient.invalidateQueries({ queryKey })
  }

  const download = async (file: StoredFile) => {
    try {
      const { blob, fileName } = await attachmentsService.download(file.id)
      saveBlob(blob, fileName ?? file.fileName)
    } catch (downloadError) {
      const { title, description } = describeError(downloadError)
      toast.error(title, description)
    }
  }

  return (
    <div className="space-y-4">
      {canUpload && <FileDropZone onFiles={(files) => void upload(files)} disabled={uploads.length > 0} />}
      {uploads.map((item) => (
        <div key={item.name} className="rounded-lg border border-border p-3">
          <p className="mb-2 truncate text-sm font-medium">{item.name}</p>
          <ProgressBar value={item.percent} showLabel />
        </div>
      ))}
      {isLoading ? (
        <SkeletonLines lines={3} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} compact />
      ) : !data || data.length === 0 ? (
        <EmptyState compact icon={<Paperclip className="size-5" />} title={t('files.empty')} />
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {data.map((file) => {
            const Icon = iconFor(file.fileName)
            const canDelete = canManage || file.uploadedById === currentUser?.employeeId
            return (
              <li key={file.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={file.fileName}>
                    {file.fileName}
                  </p>
                  <p className="text-2xs text-muted">
                    {formatFileSize(file.sizeBytes)} · {file.uploadedByName} · {formatDateTime(file.uploadedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {previewable(file) && (
                    <Button variant="ghost" size="icon-sm" onClick={() => setPreview(file)} aria-label={t('files.preview')} title={t('files.preview')}>
                      <Eye className="size-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon-sm" onClick={() => void download(file)} aria-label={t('files.download')} title={t('files.download')}>
                    <Download className="size-4" />
                  </Button>
                  {canDelete && (
                    <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(file)} aria-label={t('actions.delete')} title={t('actions.delete')} className="hover:text-danger">
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {preview && <PreviewDialog file={preview} onClose={() => setPreview(null)} />}
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && removeMutation.mutate(deleting.id)}
        loading={removeMutation.isPending}
        title={t('files.deleteTitle')}
        description={t('files.deleteConfirm', { name: deleting?.fileName ?? '' })}
        confirmLabel={t('actions.delete')}
      />
    </div>
  )
}
