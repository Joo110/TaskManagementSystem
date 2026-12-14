import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Circle, Flag, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardHeader } from '@/shared/components/Card'
import { EmptyState } from '@/shared/components/Feedback'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { FormField } from '@/shared/components/FormField'
import { Input, Textarea } from '@/shared/components/Inputs'
import { Badge } from '@/shared/components/Badge'
import { milestoneSchema, type MilestoneForm } from '@/features/projects/schemas/projectSchemas'
import { useMilestoneActions } from '@/features/projects/hooks/useProjects'
import type { Milestone } from '@/features/projects/types'
import { formatDate, todayDateOnly } from '@/shared/utils/format'
import { cn } from '@/shared/utils/cn'

export const MilestonesPanel = ({ projectId, milestones, canEdit }: { projectId: string; milestones: Milestone[]; canEdit: boolean }) => {
  const { t } = useTranslation('projects')
  const actions = useMilestoneActions(projectId)
  const [editing, setEditing] = useState<{ open: boolean; milestone?: Milestone }>({ open: false })
  const [deleting, setDeleting] = useState<Milestone | null>(null)
  const schema = useMemo(() => milestoneSchema(t), [t])
  const { register, handleSubmit, reset, formState } = useForm<MilestoneForm>({ resolver: zodResolver(schema) })
  useEffect(() => {
    if (editing.open) reset({ title: editing.milestone?.title ?? '', description: editing.milestone?.description ?? '', dueDate: editing.milestone?.dueDate ?? todayDateOnly() })
  }, [editing, reset])
  const sorted = [...milestones].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const today = todayDateOnly()
  return (
    <Card>
      <CardHeader title={t('milestones.title')} description={t('milestones.hint')} actions={canEdit && <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditing({ open: true })}>{t('milestones.add')}</Button>} />
      {sorted.length === 0 ? (
        <EmptyState compact icon={<Flag className="size-5" />} title={t('milestones.empty')} />
      ) : (
        <ul className="divide-y divide-border">
          {sorted.map((milestone) => {
            const late = !milestone.isCompleted && milestone.dueDate < today
            return (
              <li key={milestone.id} className="flex flex-wrap items-start gap-3 px-5 py-4 sm:flex-nowrap">
                <button
                  type="button"
                  disabled={!canEdit || actions.toggle.isPending}
                  onClick={() => actions.toggle.mutate({ milestoneId: milestone.id, complete: !milestone.isCompleted })}
                  className={cn('mt-0.5 shrink-0 rounded-full', milestone.isCompleted ? 'text-success' : 'text-subtle hover:text-primary', !canEdit && 'cursor-default')}
                  aria-label={milestone.isCompleted ? t('milestones.reopen') : t('milestones.complete')}
                  title={milestone.isCompleted ? t('milestones.reopen') : t('milestones.complete')}
                >
                  {milestone.isCompleted ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn('font-medium', milestone.isCompleted && 'text-muted line-through')}>{milestone.title}</p>
                  {milestone.description && <p className="mt-0.5 text-sm text-muted">{milestone.description}</p>}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-2xs">
                    <span className={late ? 'font-semibold text-danger' : 'text-muted'}>{t('milestones.due', { date: formatDate(milestone.dueDate) })}</span>
                    {milestone.isCompleted && <Badge tone="success">{t('milestones.completedOn', { date: formatDate(milestone.completedAt) })}</Badge>}
                    {late && <Badge tone="danger">{t('milestones.late')}</Badge>}
                  </div>
                </div>
                {canEdit && (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={() => setEditing({ open: true, milestone })} aria-label={t('common:actions.edit')}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(milestone)} aria-label={t('common:actions.delete')} className="hover:text-danger">
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <Dialog
        open={editing.open}
        onClose={() => setEditing({ open: false })}
        title={editing.milestone ? t('milestones.edit') : t('milestones.add')}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing({ open: false })}>
              {t('common:actions.cancel')}
            </Button>
            <Button type="submit" form="milestone-form" loading={actions.save.isPending}>
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <form
          id="milestone-form"
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit((values) =>
            actions.save.mutate({ milestoneId: editing.milestone?.id, request: { title: values.title, description: values.description || null, dueDate: values.dueDate } }, { onSuccess: () => setEditing({ open: false }) }),
          )}
        >
          <FormField label={t('milestones.name')} error={formState.errors.title?.message} required>
            <Input data-autofocus {...register('title')} />
          </FormField>
          <FormField label={t('milestones.dueDate')} error={formState.errors.dueDate?.message} required>
            <Input type="date" {...register('dueDate')} />
          </FormField>
          <FormField label={t('common:fields.description')} error={formState.errors.description?.message}>
            <Textarea rows={3} {...register('description')} />
          </FormField>
        </form>
      </Dialog>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && actions.remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        loading={actions.remove.isPending}
        title={t('milestones.deleteTitle')}
        description={t('milestones.deleteConfirm', { name: deleting?.title ?? '' })}
        confirmLabel={t('common:actions.delete')}
      />
    </Card>
  )
}
