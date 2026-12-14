import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, TriangleAlert } from 'lucide-react'
import { Button, ButtonLink } from '@/shared/components/Button'
import { FormField } from '@/shared/components/FormField'
import { PasswordInput, PasswordRequirements } from '@/features/authentication/components/PasswordInput'
import { resetPasswordSchema, type ResetPasswordForm } from '@/features/authentication/schemas'
import { authenticationService } from '@/features/authentication/services/authenticationService'

const ResetPasswordPage = () => {
  const { t } = useTranslation('auth')
  const [params] = useSearchParams()
  const email = params.get('email') ?? ''
  const token = params.get('token') ?? ''
  const [done, setDone] = useState(false)
  const schema = useMemo(() => resetPasswordSchema(t), [t])
  const { register, handleSubmit, formState, watch } = useForm<ResetPasswordForm>({ resolver: zodResolver(schema), defaultValues: { newPassword: '', confirmPassword: '' } })
  const mutation = useMutation({ mutationFn: (newPassword: string) => authenticationService.resetPassword({ email, token, newPassword }), onSuccess: () => setDone(true) })

  if (!email || !token) {
    return (
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-warning-soft text-warning">
          <TriangleAlert className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">{t('reset.invalidTitle')}</h1>
        <p className="mt-2 text-muted">{t('reset.invalidText')}</p>
        <ButtonLink to="/forgot-password" className="mt-6">
          {t('reset.requestNew')}
        </ButtonLink>
      </div>
    )
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">{t('reset.doneTitle')}</h1>
        <p className="mt-2 text-muted">{t('reset.doneText')}</p>
        <ButtonLink to="/login" className="mt-6">
          {t('backToLogin')}
        </ButtonLink>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('reset.title')}</h1>
      <p className="mt-2 text-muted">
        {t('reset.subtitle')} <span dir="ltr" className="font-medium text-foreground">{email}</span>
      </p>
      <form onSubmit={handleSubmit((values) => mutation.mutate(values.newPassword))} noValidate className="mt-8 space-y-5">
        <FormField label={t('fields.newPassword')} error={formState.errors.newPassword?.message} required>
          <PasswordInput autoComplete="new-password" {...register('newPassword')} />
        </FormField>
        <PasswordRequirements value={watch('newPassword')} />
        <FormField label={t('fields.confirmPassword')} error={formState.errors.confirmPassword?.message} required>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>
          {t('reset.submit')}
        </Button>
        <p className="text-center text-sm">
          <Link to="/login" className="font-medium text-primary hover:underline">
            {t('backToLogin')}
          </Link>
        </p>
      </form>
    </div>
  )
}

export default ResetPasswordPage
