import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Ban, CalendarClock, CheckCheck, ExternalLink, MapPin, Paperclip, Pencil } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { CardSkeleton, DescriptionList, ErrorState } from '@/shared/components/Feedback'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { Checkbox, Textarea } from '@/shared/components/Inputs'
import { FormField } from '@/shared/components/FormField'
import { SegmentedControl } from '@/shared/components/Tabs'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { ActionItemsPanel, DecisionsPanel, ParticipantsPanel } from '@/features/meetings/components/MeetingPanels'
import { useMeeting, useMeetingActions } from '@/features/meetings/hooks/useMeetings'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import type { ParticipantResponse } from '@/shared/constants/enums'
import { formatDate, formatTime } from '@/shared/utils/format'

const MeetingDetailsPage = () => {
  const { t } = useTranslation('meetings')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const user = useCurrentUser()
  const { data: meeting, isLoading, error, refetch } = useMeeting(id)
  const actions = useMeetingActions(id)
  const [cancelling, setCancelling] = useState(false)
  const [reason, setReason] = useState('')
  const [completing, setCompleting] = useState(false)
  const [minutes, setMinutes] = useState('')
  const [attendees, setAttendees] = useState<Set<string>>(new Set())

  if (isLoading) return <CardSkeleton rows={8} />
  if (error || !meeting) return <ErrorState error={error} onRetry={() => void refetch()} />

  const isOrganizer = meeting.organizerId === user?.employeeId
  const canManage = isOrganizer || can(Permissions.Meetings.Manage)
  const me = meeting.participants.find((participant) => participant.employeeId === user?.employeeId)
  const scheduled = meeting.status === 'Scheduled'

  return (
    <div>
      <PageHeader
        title={meeting.title}
        breadcrumbs={[{ label: t('title'), to: '/meetings' }, { label: meeting.title }]}
        meta={
          <>
            <StatusBadge type="MeetingStatus" value={meeting.status} />
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <CalendarClock className="size-4" />
              {formatDate(meeting.startsAt, 'long')} · <span className="num">{formatTime(meeting.startsAt)} – {formatTime(meeting.endsAt)}</span>
            </span>
          </>
        }
        actions={
          canManage &&
          scheduled && (
            <>
              <Button variant="ghost" icon={<Ban className="size-4" />} onClick={() => setCancelling(true)} className="text-danger hover:bg-danger-soft">
                {t('cancel')}
              </Button>
              <Button variant="outline" icon={<CheckCheck className="size-4" />} onClick={() => { setAttendees(new Set(meeting.participants.filter((participant) => participant.response === 'Accepted').map((participant) => participant.employeeId))); setMinutes(meeting.minutesNotes ?? ''); setCompleting(true) }}>
                {t('complete')}
              </Button>
              <ButtonLink to={`/meetings/${id}/edit`} icon={<Pencil className="size-4" />}>
                {t('common:actions.edit')}
              </ButtonLink>
            </>
          )
        }
      />
      {meeting.status === 'Cancelled' && meeting.cancellationReason && (
        <div className="mb-6 rounded-xl border border-border bg-surface-2 p-4 text-sm">
          <p className="font-semibold">{t('cancelledReason')}</p>
          <p className="mt-1 text-muted">{meeting.cancellationReason}</p>
        </div>
      )}
      {me && scheduled && !isOrganizer && (
        <Card className="mb-6">
          <CardBody className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{t('rsvp.title')}</p>
              <p className="text-sm text-muted">{t('rsvp.current', { response: te(`ParticipantResponse.${me.response}`) })}</p>
            </div>
            <SegmentedControl<ParticipantResponse>
              value={me.response}
              onChange={(response) => response !== 'Pending' && actions.respond.mutate(response)}
              options={(['Accepted', 'Tentative', 'Declined'] as const).map((value) => ({ value, label: te(`ParticipantResponse.${value}`) }))}
            />
          </CardBody>
        </Card>
      )}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title={t('agenda')} />
            <CardBody>
              {meeting.description ? <p className="text-sm leading-relaxed whitespace-pre-wrap">{meeting.description}</p> : <p className="text-sm text-subtle">{t('noAgenda')}</p>}
              {meeting.minutesNotes && (
                <div className="mt-5 border-t border-border pt-5">
                  <h3 className="mb-2 text-sm font-semibold">{t('minutes')}</h3>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{meeting.minutesNotes}</p>
                </div>
              )}
            </CardBody>
          </Card>
          <DecisionsPanel meeting={meeting} canEdit={canManage || Boolean(me)} />
          <ActionItemsPanel meeting={meeting} canEdit={canManage || Boolean(me)} />
          <Card>
            <CardHeader title={t('attachments')} icon={<Paperclip className="size-4" />} />
            <CardBody>
              <AttachmentsPanel ownerType="Meeting" ownerId={meeting.id} canUpload={canManage || Boolean(me)} canManage={canManage} />
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: t('fields.organizer'), value: meeting.organizerName },
                  { label: t('fields.location'), value: meeting.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-subtle" />{meeting.location}</span> : '—' },
                  { label: t('fields.meetingUrl'), value: meeting.meetingUrl ? <a href={meeting.meetingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline">{t('join')}<ExternalLink className="size-3.5" /></a> : '—' },
                  { label: t('fields.project'), value: meeting.projectId ? <Link to={`/projects/${meeting.projectId}`} className="text-primary hover:underline">{meeting.projectName}</Link> : '—' },
                  { label: t('fields.client'), value: meeting.clientId ? <Link to={`/clients/${meeting.clientId}`} className="text-primary hover:underline">{meeting.clientName}</Link> : '—' },
                ]}
              />
            </CardBody>
          </Card>
          <ParticipantsPanel meeting={meeting} canManage={canManage} />
        </div>
      </div>
      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        title={t('cancel')}
        description={t('cancelHint')}
        confirmDisabled={!reason.trim()}
        loading={actions.cancel.isPending}
        onConfirm={() => actions.cancel.mutate(reason.trim(), { onSuccess: () => { setCancelling(false); setReason('') } })}
        confirmLabel={t('cancel')}
      >
        <FormField label={t('common:fields.reason')} required>
          <Textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} />
        </FormField>
      </ConfirmDialog>
      <Dialog
        open={completing}
        onClose={() => setCompleting(false)}
        title={t('complete')}
        description={t('completeHint')}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setCompleting(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button variant="success" loading={actions.complete.isPending} onClick={() => actions.complete.mutate({ minutes: minutes.trim() || null, attendees: [...attendees] }, { onSuccess: () => setCompleting(false) })}>
              {t('complete')}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <FormField label={t('minutes')}>
            <Textarea rows={6} value={minutes} onChange={(event) => setMinutes(event.target.value)} maxLength={20000} />
          </FormField>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('attendance')}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {meeting.participants.map((participant) => (
                <Checkbox
                  key={participant.employeeId}
                  id={`attendee-${participant.employeeId}`}
                  checked={attendees.has(participant.employeeId)}
                  onChange={(event) => {
                    const next = new Set(attendees)
                    if (event.target.checked) next.add(participant.employeeId)
                    else next.delete(participant.employeeId)
                    setAttendees(next)
                  }}
                  label={participant.fullName}
                />
              ))}
            </div>
          </fieldset>
        </div>
      </Dialog>
    </div>
  )
}

export default MeetingDetailsPage
