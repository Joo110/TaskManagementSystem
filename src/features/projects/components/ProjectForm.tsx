import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { ClientSelect, DepartmentSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { priorities } from '@/shared/constants/enums'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { projectSchema, type ProjectForm as ProjectFormValues } from '@/features/projects/schemas/projectSchemas'
import type { ProjectDetails, SaveProjectRequest } from '@/features/projects/types'
import { numberOrNull } from '@/shared/utils/objects'
import { todayDateOnly } from '@/shared/utils/format'

const fields = ['name', 'code', 'description', 'clientId', 'managerId', 'departmentId', 'startDate', 'expectedEndDate', 'priority', 'budget', 'estimatedCost', 'actualCost', 'notes'] as const

export const ProjectForm = ({ project, submitting, onSubmit, onCancel }: { project?: ProjectDetails; submitting: boolean; onSubmit: (request: SaveProjectRequest) => Promise<unknown>; onCancel: () => void }) => {
  const { t } = useTranslation('projects')
  const { t: te } = useTranslation('enums')
  const schema = useMemo(() => projectSchema(t), [t])
  const { register, handleSubmit, control, formState, setError } = useForm<ProjectFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: project?.name ?? '',
      code: project?.code ?? '',
      description: project?.description ?? '',
      clientId: project?.clientId ?? null,
      managerId: project?.managerId ?? null,
      departmentId: project?.departmentId ?? null,
      startDate: project?.startDate ?? todayDateOnly(),
      expectedEndDate: project?.expectedEndDate ?? '',
      priority: project?.priority ?? 'Medium',
      budget: project?.budget != null ? String(project.budget) : '',
      estimatedCost: project?.estimatedCost != null ? String(project.estimatedCost) : '',
      actualCost: project ? String(project.actualCost) : '',
      notes: project?.notes ?? '',
    },
  })
  const applyServerErrors = useServerErrors(setError, fields)
  const errors = formState.errors
  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        name: values.name,
        code: values.code.toUpperCase(),
        description: values.description || null,
        clientId: values.clientId,
        managerId: values.managerId,
        departmentId: values.departmentId,
        startDate: values.startDate,
        expectedEndDate: values.expectedEndDate || null,
        priority: values.priority,
        budget: numberOrNull(values.budget),
        estimatedCost: numberOrNull(values.estimatedCost),
        actualCost: numberOrNull(values.actualCost) ?? 0,
        notes: values.notes || null,
        concurrencyStamp: project?.concurrencyStamp ?? null,
      })
    } catch (error) {
      applyServerErrors(error)
      throw error
    }
  })
  return (
    <form onSubmit={(event) => void submit(event).catch(() => undefined)} noValidate>
      <Card>
        <CardBody className="p-5 sm:p-7">
          <FormSection title={t('form.basics')} description={t('form.basicsHint')}>
            <FormField label={t('fields.name')} error={errors.name?.message} required>
              <Input {...register('name')} />
            </FormField>
            <FormField label={t('fields.code')} error={errors.code?.message} required hint={t('form.codeHint')}>
              <Input dir="ltr" className="uppercase" maxLength={20} placeholder="ERP-2026" {...register('code')} />
            </FormField>
            <FormField label={t('fields.description')} error={errors.description?.message} className="sm:col-span-2">
              <Textarea rows={4} {...register('description')} />
            </FormField>
            <FormField label={t('fields.priority')} error={errors.priority?.message} required>
              <Select options={priorities.map((value) => ({ value, label: te(`Priority.${value}`) }))} {...register('priority')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.ownership')} description={t('form.ownershipHint')}>
            <FormField label={t('fields.client')} error={errors.clientId?.message}>
              <Controller control={control} name="clientId" render={({ field }) => <ClientSelect value={field.value} onChange={field.onChange} selectedLabel={project?.clientName} />} />
            </FormField>
            <FormField label={t('fields.department')} error={errors.departmentId?.message}>
              <Controller control={control} name="departmentId" render={({ field }) => <DepartmentSelect value={field.value} onChange={field.onChange} selectedLabel={project?.departmentName} />} />
            </FormField>
            <FormField label={t('fields.manager')} error={errors.managerId?.message} className="sm:col-span-2">
              <Controller control={control} name="managerId" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} selectedLabel={project?.managerName} />} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.schedule')} description={t('form.scheduleHint')}>
            <FormField label={t('fields.startDate')} error={errors.startDate?.message} required>
              <Input type="date" {...register('startDate')} />
            </FormField>
            <FormField label={t('fields.expectedEndDate')} error={errors.expectedEndDate?.message}>
              <Input type="date" {...register('expectedEndDate')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.budget')} description={t('form.budgetHint')}>
            <FormField label={t('fields.budget')} error={errors.budget?.message}>
              <Input type="number" inputMode="decimal" min={0} step="0.01" dir="ltr" {...register('budget')} />
            </FormField>
            <FormField label={t('fields.estimatedCost')} error={errors.estimatedCost?.message}>
              <Input type="number" inputMode="decimal" min={0} step="0.01" dir="ltr" {...register('estimatedCost')} />
            </FormField>
            <FormField label={t('fields.actualCost')} error={errors.actualCost?.message}>
              <Input type="number" inputMode="decimal" min={0} step="0.01" dir="ltr" {...register('actualCost')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.notes')}>
            <FormField label={t('fields.notes')} error={errors.notes?.message} className="sm:col-span-2">
              <Textarea rows={3} {...register('notes')} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={submitting}>
            {project ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
