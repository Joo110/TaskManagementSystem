import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRightLeft, CheckCircle2, Circle, Gavel, ListChecks, Plus, UserMinus, UserPlus, Users } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { AvatarWithName } from '@/shared/components/Avatar'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { Badge } from '@/shared/components/Badge'
import { EmptyState } from '@/shared/components/Feedback'
import { Dialog } from '@/shared/components/Overlay'
import { FormField } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { EmployeeMultiSelect, EmployeeSelect, ProjectSelect } from '@/shared/components/EntitySelects'
import { useMeetingActions } from '@/features/meetings/hooks/useMeetings'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { priorities, type Priority } from '@/shared/constants/enums'
import type { MeetingActionItem, MeetingDetails } from '@/features/meetings/types'
import type { LookupOption } from '@/shared/services/lookups'
import { formatDate, formatDateTime } from '@/shared/utils/format'
import { numberOrNull } from '@/shared/utils/objects'

export const ParticipantsPanel = ({ meeting, canManage }: { meeting: MeetingDetails; canManage: boolean }) => {
  const { t } = useTranslation('meetings')
  const actions = useMeetingActions(meeting.id)
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState<LookupOption[]>([])
  const open = meeting.status === 'Scheduled'
  return (
    <Card>
      <CardHeader title={t('participants.title')} description={t('participants.count', { count: meeting.participants.length })} icon={<Users className="size-4" />} actions={canManage && open && <Button size="sm" variant="outline" icon={<UserPlus className="size-4" />} onClick={() => setAdding(true)}>{t('participants.add')}</Button>} />
      {meeting.participants.length === 0 ? (
        <EmptyState compact title={t('participants.empty')} />
      ) : (
        <ul className="divide-y divide-border">
          {meeting.participants.map((participant) => (
            <li key={participant.employeeId} className="flex items-center justify-between gap-3 px-5 py-3">
              <Link to={`/employees/${participant.employeeId}`} className="min-w-0">
                <AvatarWithName name={participant.fullName} subtitle={participant.employeeId === meeting.organizerId ? t('organizer') : undefined} />
              </Link>
              <div className="flex items-center gap-2">
                {meeting.status === 'Completed' ? (
                  participant.attended ? <Badge tone="success">{t('participants.attended')}</Badge> : <Badge>{t('participants.absent')}</Badge>
                ) : (
                  <StatusBadge type="ParticipantResponse" value={participant.response} />
                )}
                {canManage && open && participant.employeeId !== meeting.organizerId && (
                  <Button size="icon-sm" variant="ghost" onClick={() => actions.removeParticipant.mutate(participant.employeeId)} aria-label={t('participants.remove')} className="hover:text-danger">
                    <UserMinus className="size-4" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title={t('participants.add')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={selected.length === 0} loading={actions.addParticipants.isPending} onClick={() => actions.addParticipants.mutate(selected.map((item) => item.id), { onSuccess: () => { setAdding(false); setSelected([]) } })}>
              {t('common:actions.add')}
            </Button>
          </>
        }
      >
        <EmployeeMultiSelect value={selected} onChange={setSelected} excludeIds={meeting.participants.map((participant) => participant.employeeId)} max={200} />
      </Dialog>
    </Card>
  )
}

export const DecisionsPanel = ({ meeting, canEdit }: { meeting: MeetingDetails; canEdit: boolean }) => {
  const { t } = useTranslation('meetings')
  const actions = useMeetingActions(meeting.id)
  const [content, setContent] = useState('')
  return (
    <Card>
      <CardHeader title={t('decisions.title')} icon={<Gavel className="size-4" />} />
      <CardBody className="space-y-4">
        {meeting.decisions.length === 0 ? (
          <p className="text-sm text-subtle">{t('decisions.empty')}</p>
        ) : (
          <ol className="space-y-3">
            {meeting.decisions.map((decision, index) => (
              <li key={decision.id} className="flex gap-3">
                <span className="num flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-2xs font-bold text-primary-soft-foreground">{index + 1}</span>
                <div className="min-w-0">
                  <p className="text-sm whitespace-pre-wrap">{decision.content}</p>
                  <p className="mt-0.5 text-2xs text-subtle">{decision.recordedByName} · {formatDateTime(decision.recordedAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
        {canEdit && meeting.status !== 'Cancelled' && (
          <div className="flex gap-2 border-t border-border pt-4">
            <Input value={content} onChange={(event) => setContent(event.target.value)} maxLength={4000} placeholder={t('decisions.placeholder')} aria-label={t('decisions.placeholder')} />
            <Button disabled={!content.trim()} loading={actions.addDecision.isPending} onClick={() => actions.addDecision.mutate(content.trim(), { onSuccess: () => setContent('') })} icon={<Plus className="size-4" />}>
              {t('common:actions.add')}
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

export const ActionItemsPanel = ({ meeting, canEdit }: { meeting: MeetingDetails; canEdit: boolean }) => {
  const { t } = useTranslation('meetings')
  const { t: te } = useTranslation('enums')
  const canCreateTasks = useCan(Permissions.Tasks.Create)
  const actions = useMeetingActions(meeting.id)
  const [adding, setAdding] = useState(false)
  const [item, setItem] = useState({ title: '', description: '', assigneeId: null as string | null, dueDate: '' })
  const [converting, setConverting] = useState<MeetingActionItem | null>(null)
  const [conversion, setConversion] = useState({ projectId: meeting.projectId, priority: 'Medium' as Priority, estimatedHours: '' })
  return (
    <Card>
      <CardHeader title={t('actionItems.title')} icon={<ListChecks className="size-4" />} actions={canEdit && meeting.status !== 'Cancelled' && <Button size="sm" variant="outline" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>{t('actionItems.add')}</Button>} />
      {meeting.actionItems.length === 0 ? (
        <EmptyState compact title={t('actionItems.empty')} />
      ) : (
        <ul className="divide-y divide-border">
          {meeting.actionItems.map((action) => (
            <li key={action.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5 sm:flex-nowrap">
              <button
                type="button"
                disabled={!canEdit || action.status !== 'Open'}
                onClick={() => actions.completeActionItem.mutate(action.id)}
                className="mt-0.5 shrink-0 text-subtle enabled:hover:text-success disabled:cursor-default"
                aria-label={t('actionItems.markDone')}
              >
                {action.status === 'Open' ? <Circle className="size-5" /> : <CheckCircle2 className="size-5 text-success" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className={action.status === 'Done' ? 'text-muted line-through' : 'font-medium'}>{action.title}</p>
                {action.description && <p className="text-sm text-muted">{action.description}</p>}
                <p className="mt-1 text-2xs text-subtle">
                  {action.assigneeName ?? t('common:states.unassigned')}
                  {action.dueDate && ` · ${t('actionItems.due', { date: formatDate(action.dueDate) })}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge type="ActionItemStatus" value={action.status} />
                {action.convertedTaskId && (
                  <Link to={`/tasks/${action.convertedTaskId}`} className="text-2xs font-medium text-primary hover:underline">
                    {t('actionItems.viewTask')}
                  </Link>
                )}
                {action.status === 'Open' && canCreateTasks && (
                  <Button size="sm" variant="ghost" icon={<ArrowRightLeft className="size-4" />} onClick={() => { setConversion({ projectId: meeting.projectId, priority: 'Medium', estimatedHours: '' }); setConverting(action) }}>
                    {t('actionItems.convert')}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title={t('actionItems.add')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              disabled={!item.title.trim()}
              loading={actions.addActionItem.isPending}
              onClick={() =>
                actions.addActionItem.mutate(
                  { title: item.title.trim(), description: item.description.trim() || null, assigneeId: item.assigneeId, dueDate: item.dueDate || null },
                  { onSuccess: () => { setAdding(false); setItem({ title: '', description: '', assigneeId: null, dueDate: '' }) } },
                )
              }
            >
              {t('common:actions.add')}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={t('actionItems.name')} required className="sm:col-span-2">
            <Input data-autofocus value={item.title} onChange={(event) => setItem({ ...item, title: event.target.value })} maxLength={300} />
          </FormField>
          <FormField label={t('actionItems.assignee')}>
            <EmployeeSelect value={item.assigneeId} onChange={(value) => setItem({ ...item, assigneeId: value })} />
          </FormField>
          <FormField label={t('actionItems.dueDate')}>
            <Input type="date" value={item.dueDate} onChange={(event) => setItem({ ...item, dueDate: event.target.value })} />
          </FormField>
          <FormField label={t('fields.description')} className="sm:col-span-2">
            <Textarea rows={3} value={item.description} onChange={(event) => setItem({ ...item, description: event.target.value })} maxLength={4000} />
          </FormField>
        </div>
      </Dialog>
      <Dialog
        open={converting !== null}
        onClose={() => setConverting(null)}
        title={t('actionItems.convertTitle')}
        description={converting?.title}
        footer={
          <>
            <Button variant="outline" onClick={() => setConverting(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              disabled={!conversion.projectId}
              loading={actions.convertActionItem.isPending}
              onClick={() =>
                converting &&
                conversion.projectId &&
                actions.convertActionItem.mutate({ actionItemId: converting.id, request: { projectId: conversion.projectId, priority: conversion.priority, estimatedHours: numberOrNull(conversion.estimatedHours) } }, { onSuccess: () => setConverting(null) })
              }
            >
              {t('actionItems.convert')}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={t('fields.project')} required className="sm:col-span-2">
            <ProjectSelect value={conversion.projectId} selectedLabel={meeting.projectName} onChange={(value) => setConversion({ ...conversion, projectId: value })} />
          </FormField>
          <FormField label={t('actionItems.priority')}>
            <Select value={conversion.priority} onChange={(event) => setConversion({ ...conversion, priority: event.target.value as Priority })} options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} />
          </FormField>
          <FormField label={t('actionItems.estimate')}>
            <Input type="number" min={0} max={10000} step="0.5" dir="ltr" value={conversion.estimatedHours} onChange={(event) => setConversion({ ...conversion, estimatedHours: event.target.value })} />
          </FormField>
        </div>
      </Dialog>
    </Card>
  )
}
