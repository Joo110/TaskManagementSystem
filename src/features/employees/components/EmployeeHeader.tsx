import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Camera, Mail, Pencil, Phone, Power, PowerOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/shared/components/Avatar'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Badge } from '@/shared/components/Badge'
import { Card } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { attachmentsService, IMAGE_EXTENSIONS, extensionOf, MAX_FILE_SIZE_BYTES } from '@/shared/services/attachmentsService'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { useEmployeeStatus, useSetProfileImage } from '@/features/employees/hooks/useEmployees'
import type { EmployeeDetails } from '@/features/employees/types'

export const EmployeeHeader = ({ employee, canEdit, canDeactivate, canChangePhoto }: { employee: EmployeeDetails; canEdit: boolean; canDeactivate: boolean; canChangePhoto: boolean }) => {
  const { t } = useTranslation('employees')
  const { t: te } = useTranslation('enums')
  const queryClient = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const status = useEmployeeStatus(employee.id)
  const setPhoto = useSetProfileImage(employee.id)

  const uploadPhoto = async (file: File | undefined) => {
    if (!file) return
    if (!IMAGE_EXTENSIONS.includes(extensionOf(file.name)) || file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(t('photoInvalid'))
      return
    }
    setUploading(true)
    try {
      const stored = await attachmentsService.upload('Employee', employee.id, file)
      await setPhoto.mutateAsync(stored.id)
      void queryClient.invalidateQueries({ queryKey: ['attachments', 'Employee', employee.id] })
    } catch (error) {
      const { title, description } = describeError(error)
      toast.error(title, description)
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card className="mb-6 overflow-hidden">
      <div className="h-20 bg-gradient-to-l from-primary/15 via-accent/10 to-transparent sm:h-24" />
      <div className="flex flex-col gap-5 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
          <div className="relative w-fit">
            <Avatar name={employee.fullName} fileId={employee.profileImageFileId} size="xl" className="ring-4 ring-surface" />
            {canChangePhoto && (
              <>
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  disabled={uploading}
                  className="absolute -end-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-surface bg-primary text-primary-foreground shadow disabled:opacity-60"
                  aria-label={t('changePhoto')}
                  title={t('changePhoto')}
                >
                  <Camera className="size-4" />
                </button>
                <input ref={input} type="file" hidden accept={IMAGE_EXTENSIONS.join(',')} onChange={(event) => void uploadPhoto(event.target.files?.[0]).finally(() => (event.target.value = ''))} />
              </>
            )}
          </div>
          <div className="min-w-0 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold sm:text-2xl">{employee.fullName}</h1>
              <StatusBadge type="EmploymentStatus" value={employee.employmentStatus} />
              {!employee.isActive && <Badge tone="danger">{t('deactivated')}</Badge>}
            </div>
            <p className="mt-1 text-muted">
              {employee.jobTitle}
              {employee.specialization ? ` · ${employee.specialization}` : ''}
              <span className="mx-2 text-border-strong">|</span>
              <span className="num font-mono text-2xs">{employee.employeeNumber}</span>
              <span className="mx-2 text-border-strong">|</span>
              {te(`EmploymentType.${employee.employmentType}`)}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <a href={`mailto:${employee.email}`} className="inline-flex items-center gap-1.5 hover:text-primary" dir="ltr">
                <Mail className="size-4" />
                {employee.email}
              </a>
              {employee.phone && (
                <a href={`tel:${employee.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary" dir="ltr">
                  <Phone className="size-4" />
                  {employee.phone}
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canDeactivate &&
            (employee.isActive ? (
              <Button variant="outline" icon={<PowerOff className="size-4" />} onClick={() => setConfirm(true)}>
                {t('deactivate')}
              </Button>
            ) : (
              <Button variant="outline" icon={<Power className="size-4" />} onClick={() => status.mutate(true)} loading={status.isPending}>
                {t('activate')}
              </Button>
            ))}
          {canEdit && (
            <ButtonLink to={`/employees/${employee.id}/edit`} icon={<Pencil className="size-4" />}>
              {t('common:actions.edit')}
            </ButtonLink>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => status.mutate(false, { onSuccess: () => setConfirm(false) })}
        loading={status.isPending}
        title={t('deactivateTitle')}
        description={t('deactivateConfirm', { name: employee.fullName })}
        confirmLabel={t('deactivate')}
      />
    </Card>
  )
}
