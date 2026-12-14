import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ChevronDown, History, Lock, MessageSquare, Paperclip, Pencil, UserCog } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Avatar } from '@/shared/components/Avatar'
import { CardSkeleton, DescriptionList, EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { Dialog } from '@/shared/components/Overlay'
import { DropdownMenu } from '@/shared/components/Popover'
import { Checkbox, Textarea } from '@/shared/components/Inputs'
import { FormField } from '@/shared/components/FormField'
import { Timeline } from '@/shared/components/Timeline'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { EmployeeSelect } from '@/shared/components/EntitySelects'
import { SlaIndicator } from '@/features/support/components/SlaIndicator'
import { useTicket, useTicketActions, useTicketComments, useTicketHistory } from '@/features/support/hooks/useSupport'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { priorities, ticketStatuses, type TicketStatus } from '@/shared/constants/enums'
import { formatDateTime, formatMinutes, formatRelative } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

const TicketDetailsPage = () => {
  const { t } = useTranslation('support')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const user = useCurrentUser()
  const { data: ticket, isLoading, error, refetch } = useTicket(id)
  const comments = useTicketComments(id)
  const history = useTicketHistory(id)
  const actions = useTicketActions(id)
  const [statusDialog, setStatusDialog] = useState<TicketStatus | null>(null)
  const [resolution, setResolution] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [technician, setTechnician] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [internal, setInternal] = useState(false)

  if (isLoading) return <CardSkeleton rows={8} />
  if (error || !ticket) return <ErrorState error={error} onRetry={() => void refetch()} />

  const isStaff = can(Permissions.Support.Manage) || can(Permissions.Support.View)
  const involved = ticket.createdById === user?.employeeId || ticket.assignedTechnicianId === user?.employeeId || can(Permissions.Support.Manage)
  const closed = ticket.status === 'Closed'

  return (
    <div>
      <PageHeader
        title={ticket.title}
        breadcrumbs={[{ label: t('title'), to: '/support' }, { label: ticket.ticketNumber }]}
        meta={
          <>
            <span className="font-mono text-sm font-semibold text-primary" dir="ltr">{ticket.ticketNumber}</span>
            <StatusBadge type="TicketStatus" value={ticket.status} />
            <StatusBadge type="Priority" value={ticket.priority} dot={false} />
            <SlaIndicator ticket={ticket} />
          </>
        }
        actions={
          involved && (
            <>
              {!closed && (
                <DropdownMenu
                  trigger={({ toggle }) => (
                    <Button variant="outline" onClick={toggle}>
                      {t('changeStatus')}
                      <ChevronDown className="size-4" />
                    </Button>
                  )}
                  items={ticketStatuses.filter((status) => status !== ticket.status && status !== 'Open').map((status) => ({ key: status, label: te(`TicketStatus.${status}`), onSelect: () => (status === 'Resolved' ? setStatusDialog(status) : actions.status.mutate({ status, notes: null })) }))}
                />
              )}
              {!closed && (
                <DropdownMenu
                  trigger={({ toggle }) => (
                    <Button variant="outline" onClick={toggle}>
                      {t('fields.priority')}
                      <ChevronDown className="size-4" />
                    </Button>
                  )}
                  items={priorities.filter((priority) => priority !== ticket.priority).map((priority) => ({ key: priority, label: te(`Priority.${priority}`), onSelect: () => actions.priority.mutate(priority) }))}
                />
              )}
              {can(Permissions.Support.Assign) && !closed && (
                <Button variant="outline" icon={<UserCog className="size-4" />} onClick={() => { setTechnician(ticket.assignedTechnicianId); setAssigning(true) }}>
                  {ticket.assignedTechnicianId ? t('reassign') : t('assign')}
                </Button>
              )}
              {!closed && (
                <ButtonLink to={`/support/${id}/edit`} icon={<Pencil className="size-4" />}>
                  {t('common:actions.edit')}
                </ButtonLink>
              )}
            </>
          )
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title={t('fields.description')} />
            <CardBody>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{ticket.description}</p>
              {ticket.resolutionNotes && (
                <div className="mt-5 rounded-xl border border-success/25 bg-success-soft p-4">
                  <p className="text-sm font-semibold text-success">{t('resolution')}</p>
                  <p className="mt-1 text-sm whitespace-pre-wrap">{ticket.resolutionNotes}</p>
                </div>
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title={t('comments.title')} icon={<MessageSquare className="size-4" />} />
            <CardBody className="space-y-5">
              {comments.isLoading ? (
                <SkeletonLines lines={4} />
              ) : comments.error ? (
                <ErrorState error={comments.error} onRetry={() => void comments.refetch()} compact />
              ) : !comments.data || comments.data.length === 0 ? (
                <EmptyState compact title={t('comments.empty')} />
              ) : (
                <ul className="space-y-4">
                  {comments.data.map((item) => (
                    <li key={item.id} className="flex gap-3">
                      <Avatar name={item.authorName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{item.authorName}</span>
                          {item.isInternal && <Badge tone="warning" icon={<Lock className="size-3" />}>{t('comments.internal')}</Badge>}
                          <time className="text-2xs text-subtle" title={formatDateTime(item.createdAt)}>{formatRelative(item.createdAt)}</time>
                        </div>
                        <div className={cn('mt-1 rounded-xl rounded-ss-sm px-3.5 py-2.5 text-sm whitespace-pre-wrap', item.isInternal ? 'border border-warning/25 bg-warning-soft' : 'bg-surface-2')}>{item.content}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {!closed && (
                <div className="space-y-2 border-t border-border pt-5">
                  <Textarea rows={3} value={comment} onChange={(event) => setComment(event.target.value)} maxLength={8000} placeholder={t('comments.placeholder')} aria-label={t('comments.placeholder')} />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {isStaff ? <Checkbox id="internal-note" checked={internal} onChange={(event) => setInternal(event.target.checked)} label={t('comments.internalLabel')} description={t('comments.internalHint')} /> : <span />}
                    <Button size="sm" disabled={!comment.trim()} loading={actions.comment.isPending} onClick={() => actions.comment.mutate({ content: comment.trim(), isInternal: internal }, { onSuccess: () => { setComment(''); setInternal(false) } })}>
                      {t('comments.send')}
                    </Button>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title={t('attachments')} icon={<Paperclip className="size-4" />} />
            <CardBody>
              <AttachmentsPanel ownerType="SupportTicket" ownerId={ticket.id} canUpload={!closed} canManage={can(Permissions.Support.Manage)} />
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={t('sla.title')} />
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: t('sla.responseDue'), value: formatDateTime(ticket.responseDueAt) },
                  { label: t('sla.firstResponse'), value: ticket.firstRespondedAt ? formatDateTime(ticket.firstRespondedAt) : t('sla.awaiting') },
                  { label: t('sla.resolutionDue'), value: formatDateTime(ticket.resolutionDueAt) },
                  { label: t('sla.resolvedAt'), value: formatDateTime(ticket.resolvedAt), hidden: !ticket.resolvedAt },
                  { label: t('sla.resolutionTime'), value: formatMinutes(ticket.resolutionMinutes), hidden: ticket.resolutionMinutes === null },
                  { label: t('sla.closedAt'), value: formatDateTime(ticket.closedAt), hidden: !ticket.closedAt },
                ]}
              />
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: t('fields.requester'), value: ticket.createdByName },
                  { label: t('fields.technician'), value: ticket.assignedTechnicianName ?? <span className="text-subtle">{t('common:states.unassigned')}</span> },
                  { label: t('fields.category'), value: te(`TicketCategory.${ticket.category}`) },
                  { label: t('fields.department'), value: ticket.departmentName ?? '—' },
                  { label: t('fields.relatedEmployee'), value: ticket.relatedEmployeeId ? <Link to={`/employees/${ticket.relatedEmployeeId}`} className="text-primary hover:underline">{ticket.relatedEmployeeName}</Link> : '—' },
                  { label: t('fields.relatedAsset'), value: ticket.relatedAssetId ? <Link to={`/assets/${ticket.relatedAssetId}`} className="text-primary hover:underline">{ticket.relatedAssetName}</Link> : '—' },
                  { label: t('fields.createdAt'), value: formatDateTime(ticket.createdAt) },
                ]}
              />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title={t('history')} icon={<History className="size-4" />} />
            <CardBody>
              {history.isLoading ? (
                <SkeletonLines lines={4} />
              ) : history.data && history.data.length > 0 ? (
                <Timeline
                  items={history.data.map((item) => ({
                    id: item.id,
                    title: te(`TicketHistoryAction.${item.action}`),
                    time: formatRelative(item.occurredAt),
                    tone: item.action === 'SlaBreached' ? 'danger' : 'neutral',
                    icon: <History className="size-3.5" />,
                    description: (
                      <span>
                        {item.actorName ?? t('system')}
                        {(item.oldValue || item.newValue) && ` · ${item.oldValue ?? '—'} → ${item.newValue ?? '—'}`}
                      </span>
                    ),
                  }))}
                />
              ) : (
                <p className="text-sm text-subtle">{t('noHistory')}</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
      <Dialog
        open={statusDialog !== null}
        onClose={() => setStatusDialog(null)}
        title={t('resolveTitle')}
        footer={
          <>
            <Button variant="outline" onClick={() => setStatusDialog(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button variant="success" disabled={!resolution.trim()} loading={actions.status.isPending} onClick={() => statusDialog && actions.status.mutate({ status: statusDialog, notes: resolution.trim() }, { onSuccess: () => { setStatusDialog(null); setResolution('') } })}>
              {t('resolve')}
            </Button>
          </>
        }
      >
        <FormField label={t('resolution')} required hint={t('resolutionHint')}>
          <Textarea data-autofocus rows={4} value={resolution} onChange={(event) => setResolution(event.target.value)} maxLength={4000} />
        </FormField>
      </Dialog>
      <Dialog
        open={assigning}
        onClose={() => setAssigning(false)}
        title={ticket.assignedTechnicianId ? t('reassign') : t('assign')}
        description={t('assignHint')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAssigning(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={!technician || technician === ticket.assignedTechnicianId} loading={actions.assign.isPending} onClick={() => technician && actions.assign.mutate(technician, { onSuccess: () => setAssigning(false) })}>
              {t('common:actions.assign')}
            </Button>
          </>
        }
      >
        <EmployeeSelect value={technician} onChange={setTechnician} selectedLabel={ticket.assignedTechnicianName} clearable={false} />
      </Dialog>
    </div>
  )
}

export default TicketDetailsPage
