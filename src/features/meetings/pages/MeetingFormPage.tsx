import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { ClientSelect, EmployeeMultiSelect, ProjectSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { meetingSchema, type MeetingForm } from '@/features/meetings/schemas/meetingSchema'
import { useMeeting, useSaveMeeting } from '@/features/meetings/hooks/useMeetings'
import type { MeetingDetails } from '@/features/meetings/types'
import type { LookupOption } from '@/shared/services/lookups'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { fromLocalInputValue, toLocalInputValue } from '@/shared/utils/format'

const defaultStart = () => {
  const date = new Date()
  date.setMinutes(0, 0, 0)
  date.setHours(date.getHours() + 1)
  return date
}

const MeetingFormView = ({ meeting }: { meeting?: MeetingDetails }) => {
  const { t } = useTranslation('meetings')
  const navigate = useNavigate()
  const save = useSaveMeeting(meeting?.id)
  const [participants, setParticipants] = useState<LookupOption[]>(meeting?.participants.map((participant) => ({ id: participant.employeeId, label: participant.fullName })) ?? [])
  const schema = useMemo(() => meetingSchema(t), [t])
  const start = defaultStart()
  const { register, handleSubmit, control, formState, setError } = useForm<MeetingForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: meeting?.title ?? '',
      description: meeting?.description ?? '',
      startsAt: toLocalInputValue(meeting?.startsAt ?? start.toISOString()),
      endsAt: toLocalInputValue(meeting?.endsAt ?? new Date(start.getTime() + 3600_000).toISOString()),
      location: meeting?.location ?? '',
      meetingUrl: meeting?.meetingUrl ?? '',
      projectId: meeting?.projectId ?? null,
      clientId: meeting?.clientId ?? null,
    },
  })
  const applyServerErrors = useServerErrors(setError, ['title', 'description', 'startsAt', 'endsAt', 'location', 'meetingUrl', 'projectId', 'clientId'])
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({
        title: values.title,
        description: values.description || null,
        startsAt: fromLocalInputValue(values.startsAt) ?? '',
        endsAt: fromLocalInputValue(values.endsAt) ?? '',
        location: values.location || null,
        meetingUrl: values.meetingUrl || null,
        projectId: values.projectId,
        clientId: values.clientId,
        participantIds: participants.map((participant) => participant.id),
        concurrencyStamp: meeting?.concurrencyStamp ?? null,
      })
      navigate(`/meetings/${saved.id}`)
    } catch (error) {
      if (!applyServerErrors(error)) {
        const described = describeError(error)
        toast.error(described.title, described.description)
      }
    }
  })
  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <Card>
        <CardBody className="p-5 sm:p-7">
          <FormSection title={t('form.details')} description={t('form.detailsHint')}>
            <FormField label={t('fields.title')} error={errors.title?.message} required className="sm:col-span-2">
              <Input {...register('title')} />
            </FormField>
            <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2" hint={t('form.agendaHint')}>
              <Textarea rows={4} {...register('description')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.when')} description={t('form.whenHint')}>
            <FormField label={t('fields.startsAt')} error={errors.startsAt?.message} required>
              <Input type="datetime-local" {...register('startsAt')} />
            </FormField>
            <FormField label={t('fields.endsAt')} error={errors.endsAt?.message} required>
              <Input type="datetime-local" {...register('endsAt')} />
            </FormField>
            <FormField label={t('fields.location')} error={errors.location?.message}>
              <Input placeholder={t('form.locationPlaceholder')} {...register('location')} />
            </FormField>
            <FormField label={t('fields.meetingUrl')} error={errors.meetingUrl?.message}>
              <Input type="url" dir="ltr" placeholder="https://" {...register('meetingUrl')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.people')} description={t('form.peopleHint')}>
            <FormField label={t('fields.participants')} className="sm:col-span-2">
              <EmployeeMultiSelect value={participants} onChange={setParticipants} max={200} />
            </FormField>
            <FormField label={t('fields.project')} error={errors.projectId?.message}>
              <Controller control={control} name="projectId" render={({ field }) => <ProjectSelect value={field.value} onChange={field.onChange} selectedLabel={meeting?.projectName} />} />
            </FormField>
            <FormField label={t('fields.client')} error={errors.clientId?.message}>
              <Controller control={control} name="clientId" render={({ field }) => <ClientSelect value={field.value} onChange={field.onChange} selectedLabel={meeting?.clientName} />} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={() => navigate(meeting ? `/meetings/${meeting.id}` : '/meetings')} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {meeting ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}

const MeetingFormPage = () => {
  const { t } = useTranslation('meetings')
  const { id } = useParams()
  const { data: meeting, isLoading, error, refetch } = useMeeting(id)
  const title = id ? t('editTitle') : t('createTitle')
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/meetings' }, ...(meeting ? [{ label: meeting.title, to: `/meetings/${meeting.id}` }] : []), { label: title }]} />
      {!id ? <MeetingFormView /> : isLoading ? <CardSkeleton rows={8} /> : error || !meeting ? <ErrorState error={error} onRetry={() => void refetch()} /> : <MeetingFormView meeting={meeting} />}
    </div>
  )
}

export default MeetingFormPage
