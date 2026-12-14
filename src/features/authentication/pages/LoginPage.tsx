import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Info, Mail } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Checkbox, Input } from '@/shared/components/Inputs'
import { FormField } from '@/shared/components/FormField'
import { PasswordInput } from '@/features/authentication/components/PasswordInput'
import { loginSchema, type LoginForm } from '@/features/authentication/schemas'
import { useAuthStore } from '@/features/authentication/store/authStore'
import { isApiError } from '@/shared/services/apiError'
import { describeError } from '@/shared/services/errorMessages'

const LoginPage = () => {
  const { t } = useTranslation('auth')
  const login = useAuthStore((state) => state.login)
  const signOutReason = useAuthStore((state) => state.signOutReason)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)
  const schema = useMemo(() => loginSchema(t), [t])
  const { register, handleSubmit, formState } = useForm<LoginForm>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true } })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await login({ email: values.email.trim(), password: values.password }, values.remember)
      const redirect = params.get('redirect')
      navigate(redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/', { replace: true })
    } catch (error) {
      if (isApiError(error) && error.kind === 'unauthorized') setFormError(t('invalidCredentials'))
      else if (isApiError(error) && error.kind === 'rateLimited') setFormError(t('tooManyAttempts'))
      else {
        const described = describeError(error)
        setFormError(described.description ? `${described.title} — ${described.description}` : described.title)
      }
    }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('login.title')}</h1>
      <p className="mt-2 text-muted">{t('login.subtitle')}</p>
      {signOutReason === 'expired' && !formError && (
        <div role="status" className="mt-6 flex gap-2.5 rounded-xl border border-info/25 bg-info-soft p-3.5 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" />
          {t('sessionExpired')}
        </div>
      )}
      {formError && (
        <div role="alert" className="mt-6 flex gap-2.5 rounded-xl border border-danger/25 bg-danger-soft p-3.5 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {formError}
        </div>
      )}
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <FormField label={t('fields.email')} error={formState.errors.email?.message} required>
          <Input type="email" autoComplete="username" dir="ltr" startIcon={<Mail className="size-4" />} placeholder="name@company.com" {...register('email')} />
        </FormField>
        <FormField label={t('fields.password')} error={formState.errors.password?.message} required>
          <PasswordInput autoComplete="current-password" {...register('password')} />
        </FormField>
        <div className="flex items-center justify-between gap-3">
          <Checkbox id="remember" label={t('login.remember')} {...register('remember')} />
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            {t('login.forgot')}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={formState.isSubmitting}>
          {t('login.submit')}
        </Button>
      </form>
      <p className="mt-6 text-2xs leading-relaxed text-subtle">{t('login.rememberHint')}</p>
    </div>
  )
}

export default LoginPage
