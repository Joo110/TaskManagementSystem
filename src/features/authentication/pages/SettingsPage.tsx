import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Laptop, LogOut, Moon, Palette, ShieldCheck, Sun } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { FormField } from '@/shared/components/FormField'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { SegmentedControl } from '@/shared/components/Tabs'
import { PasswordInput, PasswordRequirements } from '@/features/authentication/components/PasswordInput'
import { changePasswordSchema, type ChangePasswordForm } from '@/features/authentication/schemas'
import { authenticationService } from '@/features/authentication/services/authenticationService'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { useServerErrors } from '@/shared/hooks/useServerErrors'
import { usePreferences, type ThemePreference } from '@/shared/hooks/usePreferences'
import type { Language } from '@/app/config/i18n'
import { describeError } from '@/shared/services/errorMessages'
import { toast } from '@/shared/services/toast'

const SettingsPage = () => {
  const { t } = useTranslation('settings')
  const theme = usePreferences((state) => state.theme)
  const setTheme = usePreferences((state) => state.setTheme)
  const language = usePreferences((state) => state.language)
  const setLanguage = usePreferences((state) => state.setLanguage)
  const logoutEverywhere = useAuthStore((state) => state.logoutEverywhere)
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const schema = useMemo(() => changePasswordSchema(t), [t])
  const { register, handleSubmit, formState, reset, watch, setError } = useForm<ChangePasswordForm>({ resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } })
  const applyServerErrors = useServerErrors(setError, ['currentPassword', 'newPassword'])
  const change = useMutation({
    mutationFn: (values: ChangePasswordForm) => authenticationService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    meta: { successMessage: t('security.changed') },
    onSuccess: () => reset(),
    onError: applyServerErrors,
  })
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={t('title')} description={t('subtitle')} />
      <Card>
        <CardHeader title={t('appearance.title')} description={t('appearance.hint')} icon={<Palette className="size-4" />} />
        <CardBody className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">{t('appearance.theme')}</p>
              <p className="text-2xs text-muted">{t('appearance.themeHint')}</p>
            </div>
            <SegmentedControl<ThemePreference>
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'light', label: t('appearance.light'), icon: <Sun className="size-4" /> },
                { value: 'dark', label: t('appearance.dark'), icon: <Moon className="size-4" /> },
                { value: 'system', label: t('appearance.system'), icon: <Laptop className="size-4" /> },
              ]}
            />
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">{t('appearance.language')}</p>
              <p className="text-2xs text-muted">{t('appearance.languageHint')}</p>
            </div>
            <SegmentedControl<Language>
              value={language}
              onChange={setLanguage}
              options={[
                { value: 'ar', label: 'العربية' },
                { value: 'en', label: 'English' },
              ]}
            />
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('security.title')} description={t('security.hint')} icon={<ShieldCheck className="size-4" />} />
        <CardBody>
          <form onSubmit={handleSubmit((values) => change.mutate(values))} noValidate className="grid max-w-xl gap-4">
            <FormField label={t('auth:fields.currentPassword')} error={formState.errors.currentPassword?.message} required>
              <PasswordInput autoComplete="current-password" {...register('currentPassword')} />
            </FormField>
            <FormField label={t('auth:fields.newPassword')} error={formState.errors.newPassword?.message} required>
              <PasswordInput autoComplete="new-password" {...register('newPassword')} />
            </FormField>
            <PasswordRequirements value={watch('newPassword')} />
            <FormField label={t('auth:fields.confirmPassword')} error={formState.errors.confirmPassword?.message} required>
              <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
            </FormField>
            <div>
              <Button type="submit" loading={change.isPending}>
                {t('security.change')}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title={t('sessions.title')} description={t('sessions.hint')} icon={<LogOut className="size-4" />} />
        <CardBody>
          <Button variant="outline" className="text-danger" icon={<LogOut className="size-4" />} onClick={() => setConfirmLogoutAll(true)}>
            {t('sessions.logoutAll')}
          </Button>
        </CardBody>
      </Card>
      <ConfirmDialog
        open={confirmLogoutAll}
        onClose={() => setConfirmLogoutAll(false)}
        title={t('sessions.logoutAll')}
        description={t('sessions.confirm')}
        loading={loggingOut}
        onConfirm={() => {
          setLoggingOut(true)
          void logoutEverywhere()
            .catch((error: unknown) => {
              const described = describeError(error)
              toast.error(described.title, described.description)
            })
            .finally(() => setLoggingOut(false))
        }}
        confirmLabel={t('sessions.logoutAll')}
      />
    </div>
  )
}

export default SettingsPage
