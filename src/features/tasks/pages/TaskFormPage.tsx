import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { EmployeeSelect, ProjectSelect, TaskSelect, TeamSelect } from '@/shared/components/EntitySelects'
import { EntityMultiSelect } from '@/shared/components/EntitySelect'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { priorities } from '@/shared/constants/enums'
import { lookups, type LookupOption } from '@/shared/services/lookups'
import { useSaveTask, useTask } from '@/features/tasks/hooks/useTasks'
import { createTaskSchema, updateTaskSchema, type CreateTaskForm, type UpdateTaskForm } from '@/features/tasks/schemas/taskSchemas'
import type { TaskDetails } from '@/features/tasks/types'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'
import { numberOrNull } from '@/shared/utils/objects'
import { fromLocalInputValue, toLocalInputValue } from '@/shared/utils/format'

const reportError = (error: unknown) => {
  if (!isApiError(error) || error.kind !== 'validation' || Object.keys(error.fieldErrors).length === 0) {
    const described = describeError(error)
    toast.error(described.title, described.description)
  }
}

const CreateTaskFormView = () => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const save = useSaveTask()
  const [dependencies, setDependencies] = useState<LookupOption[]>([])
  const schema = useMemo(() => createTaskSchema(t), [t])
  const { register, handleSubmit, control, formState, setError, watch, setValue } = useForm<CreateTaskForm>({
    resolver: zodResolver(schema),
    defaultValues: { projectId: params.get('projectId'), parentTaskId: params.get('parentTaskId'), title: '', description: '', assigneeId: null, teamId: null, priority: 'Medium', startDate: '', dueDate: '', estimatedHours: '' },
  })
  const applyServerErrors = useServerErrors(setError, ['projectId', 'parentTaskId', 'title', 'description', 'assigneeId', 'teamId', 'priority', 'startDate', 'dueDate', 'estimatedHours'])
  const projectId = watch('projectId')
  const errors = formState.errors
  const dependencyFetcher = useMemo(() => (search: string, signal?: AbortSignal) => lookups.tasks(search, signal, projectId ? { projectId } : undefined), [projectId])

  const submit = handleSubmit(async (values) => {
    try {
      const task = await save.mutateAsync({
        projectId: values.projectId ?? '',
        parentTaskId: values.parentTaskId,
        title: values.title,
        description: values.description || null,
        assigneeId: values.assigneeId,
        teamId: values.teamId,
        priority: values.priority,
        startDate: values.startDate || null,
        dueDate: fromLocalInputValue(values.dueDate),
        estimatedHours: numberOrNull(values.estimatedHours),
        dependsOnTaskIds: dependencies.length > 0 ? dependencies.map((item) => item.id) : null,
      })
      navigate(`/tasks/${task.id}`)
    } catch (error) {
      if (!applyServerErrors(error)) reportError(error)
    }
  })

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <Card>
        <CardBody className="p-5 sm:p-7">
          <FormSection title={t('form.placement')} description={t('form.placementHint')}>
            <FormField label={t('fields.project')} error={errors.projectId?.message} required>
              <Controller
                control={control}
                name="projectId"
                render={({ field }) => (
                  <ProjectSelect
                    value={field.value}
                    clearable={false}
                    onChange={(value) => {
                      field.onChange(value)
                      setValue('parentTaskId', null)
                      setValue('teamId', null)
                      setDependencies([])
                    }}
                  />
                )}
              />
            </FormField>
            <FormField label={t('fields.parentTask')} error={errors.parentTaskId?.message} hint={t('form.parentHint')}>
              <Controller control={control} name="parentTaskId" render={({ field }) => <TaskSelect projectId={projectId} value={field.value} onChange={field.onChange} disabled={!projectId} />} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.details')} description={t('form.detailsHint')}>
            <FormField label={t('fields.title')} error={errors.title?.message} required className="sm:col-span-2">
              <Input {...register('title')} />
            </FormField>
            <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2" hint={t('form.descriptionHint')}>
              <Textarea rows={6} {...register('description')} />
            </FormField>
            <FormField label={t('fields.priority')} error={errors.priority?.message} required>
              <Select options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} {...register('priority')} />
            </FormField>
            <FormField label={t('fields.estimatedHours')} error={errors.estimatedHours?.message}>
              <Input type="number" inputMode="decimal" min={0} max={10000} step="0.25" dir="ltr" {...register('estimatedHours')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.assignment')} description={t('form.assignmentHint')}>
            <FormField label={t('fields.assignee')} error={errors.assigneeId?.message}>
              <Controller control={control} name="assigneeId" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} />} />
            </FormField>
            <FormField label={t('fields.team')} error={errors.teamId?.message} hint={t('form.teamHint')}>
              <Controller control={control} name="teamId" render={({ field }) => <TeamSelect value={field.value} onChange={field.onChange} />} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.schedule')} description={t('form.scheduleHint')}>
            <FormField label={t('fields.startDate')} error={errors.startDate?.message}>
              <Input type="date" {...register('startDate')} />
            </FormField>
            <FormField label={t('fields.dueDate')} error={errors.dueDate?.message}>
              <Input type="datetime-local" {...register('dueDate')} />
            </FormField>
            <FormField label={t('fields.dependencies')} hint={t('form.dependenciesHint')} className="sm:col-span-2">
              <EntityMultiSelect fetcher={dependencyFetcher} cacheKey={`task-deps-${projectId ?? ''}`} value={dependencies} onChange={setDependencies} disabled={!projectId} max={50} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={() => navigate(-1)} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}

const EditTaskFormView = ({ task }: { task: TaskDetails }) => {
  const { t } = useTranslation('tasks')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const save = useSaveTask(task.id)
  const schema = useMemo(() => updateTaskSchema(t), [t])
  const { register, handleSubmit, formState, setError } = useForm<UpdateTaskForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task.title,
      description: task.description ?? '',
      priority: task.priority,
      startDate: task.startDate ?? '',
      dueDate: toLocalInputValue(task.dueDate),
      estimatedHours: task.estimatedHours != null ? String(task.estimatedHours) : '',
      completionPercentage: task.status === 'Completed' ? '' : String(Math.min(task.completionPercentage, 99)),
    },
  })
  const applyServerErrors = useServerErrors(setError, ['title', 'description', 'priority', 'startDate', 'dueDate', 'estimatedHours', 'completionPercentage'])
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      await save.mutateAsync({
        title: values.title,
        description: values.description || null,
        priority: values.priority,
        startDate: values.startDate || null,
        dueDate: fromLocalInputValue(values.dueDate),
        estimatedHours: numberOrNull(values.estimatedHours),
        completionPercentage: numberOrNull(values.completionPercentage),
        concurrencyStamp: task.concurrencyStamp,
      })
      navigate(`/tasks/${task.id}`)
    } catch (error) {
      if (!applyServerErrors(error)) reportError(error)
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
            <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2">
              <Textarea rows={8} {...register('description')} />
            </FormField>
            <FormField label={t('fields.priority')} error={errors.priority?.message} required>
              <Select options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} {...register('priority')} />
            </FormField>
            <FormField label={t('fields.estimatedHours')} error={errors.estimatedHours?.message}>
              <Input type="number" inputMode="decimal" min={0} max={10000} step="0.25" dir="ltr" {...register('estimatedHours')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.schedule')} description={t('form.scheduleHint')}>
            <FormField label={t('fields.startDate')} error={errors.startDate?.message}>
              <Input type="date" {...register('startDate')} />
            </FormField>
            <FormField label={t('fields.dueDate')} error={errors.dueDate?.message}>
              <Input type="datetime-local" {...register('dueDate')} />
            </FormField>
            <FormField label={t('fields.completion')} error={errors.completionPercentage?.message} hint={t('form.completionHint')}>
              <Input type="number" min={0} max={99} dir="ltr" disabled={task.status === 'Completed'} {...register('completionPercentage')} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={() => navigate(`/tasks/${task.id}`)} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {t('common:actions.saveChanges')}
          </Button>
        </div>
      </Card>
    </form>
  )
}

const TaskFormPage = () => {
  const { t } = useTranslation('tasks')
  const { id } = useParams()
  const { data: task, isLoading, error, refetch } = useTask(id)
  const title = id ? t('editTitle') : t('createTitle')
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/tasks' }, ...(task ? [{ label: task.key, to: `/tasks/${task.id}` }] : []), { label: title }]} />
      {!id ? <CreateTaskFormView /> : isLoading ? <CardSkeleton rows={8} /> : error || !task ? <ErrorState error={error} onRetry={() => void refetch()} /> : <EditTaskFormView task={task} />}
    </div>
  )
}

export default TaskFormPage
