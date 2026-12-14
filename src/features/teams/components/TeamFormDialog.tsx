import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Dialog } from '@/shared/components/Overlay'
import { Button } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { DepartmentSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { teamSchema, type TeamForm } from '@/features/teams/schemas/teamSchema'
import { useSaveTeam } from '@/features/teams/hooks/useTeams'
import type { Team } from '@/features/teams/types'

export const TeamFormDialog = ({ open, onClose, team }: { open: boolean; onClose: () => void; team?: Team }) => {
  const { t } = useTranslation('teams')
  const schema = useMemo(() => teamSchema(t), [t])
  const save = useSaveTeam(team?.id)
  const { register, handleSubmit, control, formState, reset, setError } = useForm<TeamForm>({ resolver: zodResolver(schema) })
  const applyServerErrors = useServerErrors(setError, ['name', 'description', 'departmentId', 'leaderId'])
  useEffect(() => {
    if (open) reset({ name: team?.name ?? '', description: team?.description ?? '', departmentId: team?.departmentId ?? null, leaderId: team?.leaderId ?? null })
  }, [open, team, reset])
  const submit = handleSubmit((values) =>
    save.mutate(
      { name: values.name, description: values.description || null, departmentId: values.departmentId ?? '', leaderId: values.leaderId, concurrencyStamp: team?.concurrencyStamp ?? null },
      { onSuccess: onClose, onError: applyServerErrors },
    ),
  )
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={team ? t('editTitle') : t('createTitle')}
      dismissible={!save.isPending}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="team-form" loading={save.isPending}>
            {t('common:actions.save')}
          </Button>
        </>
      }
    >
      <form id="team-form" onSubmit={(event) => void submit(event)} noValidate className="space-y-4">
        <FormField label={t('fields.name')} error={formState.errors.name?.message} required>
          <Input data-autofocus {...register('name')} />
        </FormField>
        <FormField label={t('fields.department')} error={formState.errors.departmentId?.message} required hint={t('departmentHint')}>
          <Controller control={control} name="departmentId" render={({ field }) => <DepartmentSelect value={field.value} onChange={field.onChange} selectedLabel={team?.departmentName} clearable={false} />} />
        </FormField>
        <FormField label={t('fields.leader')} error={formState.errors.leaderId?.message}>
          <Controller control={control} name="leaderId" render={({ field }) => <EmployeeSelect value={field.value} onChange={field.onChange} selectedLabel={team?.leaderName} />} />
        </FormField>
        <FormField label={t('fields.description')} error={formState.errors.description?.message}>
          <Textarea rows={3} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
