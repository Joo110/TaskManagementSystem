import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { FormField, FormSection } from '@/shared/components/FormField'
import { Input, Select, Textarea } from '@/shared/components/Inputs'
import { DepartmentSelect, EmployeeSelect, TeamSelect } from '@/shared/components/EntitySelects'
import { employmentStatuses, employmentTypes } from '@/shared/constants/enums'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { employeeSchema, type EmployeeForm as EmployeeFormValues } from '@/features/employees/schemas/employeeSchema'
import type { EmployeeDetails, EmployeeWriteRequest } from '@/features/employees/types'
import { todayDateOnly } from '@/shared/utils/format'

const fields = ['fullName', 'email', 'phone', 'jobTitle', 'specialization', 'departmentId', 'teamId', 'managerId', 'joiningDate', 'employmentType', 'employmentStatus', 'notes'] as const

export interface EmployeeFormProps {
  employee?: EmployeeDetails
  submitting: boolean
  onSubmit: (request: EmployeeWriteRequest) => Promise<unknown>
  onCancel: () => void
  canViewSensitive: boolean
}

export const EmployeeForm = ({ employee, submitting, onSubmit, onCancel, canViewSensitive }: EmployeeFormProps) => {
  const { t } = useTranslation('employees')
  const { t: te } = useTranslation('enums')
  const schema = useMemo(() => employeeSchema(t), [t])
  const { register, handleSubmit, control, formState, setError, watch, setValue } = useForm<EmployeeFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: employee?.fullName ?? '',
      email: employee?.email ?? '',
      phone: employee?.phone ?? '',
      jobTitle: employee?.jobTitle ?? '',
      specialization: employee?.specialization ?? '',
      departmentId: employee?.departmentId ?? null,
      teamId: employee?.teamId ?? null,
      managerId: employee?.managerId ?? null,
      joiningDate: employee?.joiningDate ?? todayDateOnly(),
      employmentType: employee?.employmentType ?? 'FullTime',
      employmentStatus: employee?.employmentStatus ?? 'Active',
      notes: employee?.notes ?? '',
    },
  })
  const applyServerErrors = useServerErrors(setError, fields)
  const departmentId = watch('departmentId')
  const errors = formState.errors

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit({
        ...values,
        phone: values.phone || null,
        specialization: values.specialization || null,
        notes: values.notes || null,
        concurrencyStamp: employee?.concurrencyStamp ?? null,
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
          <FormSection title={t('form.personal')} description={t('form.personalHint')}>
            <FormField label={t('fields.fullName')} error={errors.fullName?.message} required className="sm:col-span-2">
              <Input autoComplete="name" {...register('fullName')} />
            </FormField>
            <FormField label={t('fields.email')} error={errors.email?.message} required>
              <Input type="email" dir="ltr" autoComplete="email" {...register('email')} />
            </FormField>
            <FormField label={t('fields.phone')} error={errors.phone?.message} hint={!canViewSensitive && employee ? t('form.sensitiveHidden') : undefined}>
              <Input type="tel" dir="ltr" autoComplete="tel" placeholder="+966 5x xxx xxxx" {...register('phone')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.job')} description={t('form.jobHint')}>
            <FormField label={t('fields.jobTitle')} error={errors.jobTitle?.message} required>
              <Input {...register('jobTitle')} />
            </FormField>
            <FormField label={t('fields.specialization')} error={errors.specialization?.message}>
              <Input placeholder={t('form.specializationPlaceholder')} {...register('specialization')} />
            </FormField>
            <FormField label={t('fields.employmentType')} error={errors.employmentType?.message} required>
              <Select options={employmentTypes.map((value) => ({ value, label: te(`EmploymentType.${value}`) }))} {...register('employmentType')} />
            </FormField>
            <FormField label={t('fields.employmentStatus')} error={errors.employmentStatus?.message} required>
              <Select options={employmentStatuses.map((value) => ({ value, label: te(`EmploymentStatus.${value}`) }))} {...register('employmentStatus')} />
            </FormField>
            <FormField label={t('fields.joiningDate')} error={errors.joiningDate?.message} required>
              <Input type="date" {...register('joiningDate')} />
            </FormField>
          </FormSection>
          <FormSection title={t('form.organization')} description={t('form.organizationHint')}>
            <FormField label={t('fields.department')} error={errors.departmentId?.message}>
              <Controller
                control={control}
                name="departmentId"
                render={({ field }) => (
                  <DepartmentSelect
                    value={field.value}
                    selectedLabel={employee?.departmentName}
                    onChange={(value) => {
                      field.onChange(value)
                      if (value !== departmentId) setValue('teamId', null)
                    }}
                  />
                )}
              />
            </FormField>
            <FormField label={t('fields.team')} error={errors.teamId?.message} hint={!departmentId ? t('form.teamHint') : undefined}>
              <Controller control={control} name="teamId" render={({ field }) => <TeamSelect departmentId={departmentId} value={field.value} selectedLabel={employee?.teamName} onChange={field.onChange} />} />
            </FormField>
            <FormField label={t('fields.manager')} error={errors.managerId?.message} className="sm:col-span-2">
              <Controller
                control={control}
                name="managerId"
                render={({ field }) => <EmployeeSelect value={field.value} selectedLabel={employee?.managerName} onChange={field.onChange} excludeIds={employee ? [employee.id] : undefined} />}
              />
            </FormField>
          </FormSection>
          <FormSection title={t('form.notes')} description={t('form.notesHint')}>
            <FormField label={t('fields.notes')} error={errors.notes?.message} className="sm:col-span-2">
              <Textarea rows={4} {...register('notes')} />
            </FormField>
          </FormSection>
        </CardBody>
        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" loading={submitting}>
            {employee ? t('common:actions.saveChanges') : t('create')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
