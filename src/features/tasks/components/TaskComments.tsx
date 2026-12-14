import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AtSign, MessageSquare, Pencil, Trash2 } from 'lucide-react'
import { Avatar } from '@/shared/components/Avatar'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Textarea } from '@/shared/components/Inputs'
import { Badge } from '@/shared/components/Badge'
import { EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { Pagination } from '@/shared/components/Pagination'
import { EmployeeMultiSelect } from '@/shared/components/EntitySelects'
import { useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { useTaskCommentActions, useTaskComments } from '@/features/tasks/hooks/useTasks'
import type { LookupOption } from '@/shared/services/lookups'
import type { TaskComment } from '@/features/tasks/types'
import { formatDateTime, formatRelative } from '@/shared/utils/format'

export const TaskComments = ({ taskId, canModerate }: { taskId: string; canModerate: boolean }) => {
  const { t } = useTranslation('tasks')
  const user = useCurrentUser()
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useTaskComments(taskId, { pageNumber: page, pageSize: 20 })
  const actions = useTaskCommentActions(taskId)
  const [content, setContent] = useState('')
  const [mentions, setMentions] = useState<LookupOption[]>([])
  const [showMentions, setShowMentions] = useState(false)
  const [editing, setEditing] = useState<{ id: string; content: string } | null>(null)
  const [deleting, setDeleting] = useState<TaskComment | null>(null)
  const trimmed = content.trim()

  const submit = () => {
    if (!trimmed || trimmed.length > 8000) return
    actions.add.mutate(
      { content: trimmed, mentions: mentions.map((mention) => mention.id) },
      {
        onSuccess: () => {
          setContent('')
          setMentions([])
          setShowMentions(false)
          if (data && data.totalPages > page) setPage(data.totalPages)
        },
      },
    )
  }

  return (
    <Card>
      <CardHeader title={t('comments.title')} description={data ? t('comments.count', { count: data.totalCount }) : undefined} icon={<MessageSquare className="size-4" />} />
      <CardBody className="space-y-5">
        {isLoading ? (
          <SkeletonLines lines={4} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} compact />
        ) : !data || data.items.length === 0 ? (
          <EmptyState compact title={t('comments.empty')} />
        ) : (
          <ul className="space-y-5">
            {data.items.map((comment) => {
              const mine = comment.authorId === user?.employeeId
              return (
                <li key={comment.id} className="flex gap-3">
                  <Avatar name={comment.authorName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-semibold">{comment.authorName}</span>
                      <time className="text-2xs text-subtle" title={formatDateTime(comment.createdAt)}>
                        {formatRelative(comment.createdAt)}
                      </time>
                      {comment.updatedAt && !comment.isDeleted && <span className="text-2xs text-subtle">({t('comments.edited')})</span>}
                    </div>
                    {comment.isDeleted ? (
                      <p className="mt-1 text-sm text-subtle italic">{t('comments.deleted')}</p>
                    ) : editing?.id === comment.id ? (
                      <div className="mt-2 space-y-2">
                        <Textarea rows={3} value={editing.content} onChange={(event) => setEditing({ id: comment.id, content: event.target.value })} maxLength={8000} />
                        <div className="flex gap-2">
                          <Button size="sm" loading={actions.update.isPending} disabled={!editing.content.trim()} onClick={() => actions.update.mutate({ commentId: comment.id, content: editing.content.trim() }, { onSuccess: () => setEditing(null) })}>
                            {t('common:actions.save')}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                            {t('common:actions.cancel')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1 rounded-xl rounded-ss-sm bg-surface-2 px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap">{comment.content}</div>
                    )}
                    {comment.mentions.length > 0 && !comment.isDeleted && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {comment.mentions.map((mention) => (
                          <Badge key={mention.id} tone="primary" icon={<AtSign className="size-3" />}>
                            {mention.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {!comment.isDeleted && editing?.id !== comment.id && (mine || canModerate) && (
                      <div className="mt-1 flex gap-1">
                        {mine && (
                          <button type="button" onClick={() => setEditing({ id: comment.id, content: comment.content })} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-2xs text-muted hover:bg-surface-3 hover:text-foreground">
                            <Pencil className="size-3" />
                            {t('common:actions.edit')}
                          </button>
                        )}
                        <button type="button" onClick={() => setDeleting(comment)} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-2xs text-muted hover:bg-danger-soft hover:text-danger">
                          <Trash2 className="size-3" />
                          {t('common:actions.delete')}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {data && data.totalPages > 1 && <Pagination pageNumber={data.pageNumber} pageSize={data.pageSize} totalCount={data.totalCount} totalPages={data.totalPages} onPageChange={setPage} />}
        <div className="flex gap-3 border-t border-border pt-5">
          <Avatar name={user?.fullName ?? user?.email} size="sm" />
          <div className="min-w-0 flex-1 space-y-2">
            <Textarea
              rows={3}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={t('comments.placeholder')}
              maxLength={8000}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit()
              }}
              aria-label={t('comments.placeholder')}
            />
            {showMentions && <EmployeeMultiSelect value={mentions} onChange={setMentions} max={25} placeholder={t('comments.mentionPlaceholder')} />}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button size="sm" variant="ghost" icon={<AtSign className="size-4" />} onClick={() => setShowMentions((value) => !value)}>
                {t('comments.mention')}
                {mentions.length > 0 && ` (${mentions.length})`}
              </Button>
              <Button size="sm" onClick={submit} loading={actions.add.isPending} disabled={!trimmed}>
                {t('comments.send')}
              </Button>
            </div>
          </div>
        </div>
      </CardBody>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && actions.remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        loading={actions.remove.isPending}
        title={t('comments.deleteTitle')}
        description={t('comments.deleteConfirm')}
        confirmLabel={t('common:actions.delete')}
      />
    </Card>
  )
}
