import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { EmployeeSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { departmentSchema, type DepartmentForm } from '@/features/departments/schemas/departmentSchema'
import { useSaveDepartment } from '@/features/departments/hooks/useDepartments'
import type { Department } from '@/features/departments/types'

export const DepartmentFormDialog = ({ open, onClose, department, onSaved }: { open: boolean; onClose: () => void; department?: Department; onSaved?: (department: Department) => void }) => {
  const { t } = useTranslation('departments')
  const schema = useMemo(() => departmentSchema(t), [t])
  const save = useSaveDepartment(department?.id)
  const { register, handleSubmit, control, formState, reset, setError } = useForm<DepartmentForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['name', 'description', 'managerId'])
  useEffect(() => {
    if (open) reset({ name: department?.name ?? '', description: department?.description ?? '', managerId: department?.managerId ?? null })
  }, [open, department, reset])
  const submit = handleSubmit((values) =>
    save.mutate(
      { name: values.name, description: values.description || null, managerId: values.managerId, concurrencyStamp: department?.concurrencyStamp ?? null },
      {
        onSuccess: (saved) => {
          onSaved?.(saved)
          onClose()
        },
        onError: applyServerErrors,
      },
    ),
  )
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={department ? t('editTitle') : t('createTitle')}
      dismissible={!save.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="department-form" loading={save.isPending}>
            {t('common:actions.save')}
          </Button>
        </>
      }
    >
      <form id="department-form" onSubmit={(event) => void submit(event)} noValidate className="space-y-4">
        <FormField label={t('fields.name')} error={formState.errors.name?.message} required>
          <Input data-autofocus {...register('name')} />
        </FormField>
        <FormField label={t('fields.description')} error={formState.errors.description?.message}>
          <Textarea rows={3} {...register('description')} />
        </FormField>
        <FormField label={t('fields.manager')} error={formState.errors.managerId?.message}>
          <Controller control={control} name="managerId" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} selectedLabel={department?.managerName} />} />
        </FormField>
      </form>
    </Dialog>
  )
}
