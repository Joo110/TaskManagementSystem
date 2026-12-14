import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, MailCheck, Mail } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Input } from '@/shared/components/Inputs'
import { FormField } from '@/shared/components/FormField'
import { forgotPasswordSchema, type ForgotPasswordForm } from '@/features/authentication/schemas'
import { authenticationService } from '@/features/authentication/services/authenticationService'

const ForgotPasswordPage = () => {
  const { t, i18n } = useTranslation('auth')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const schema = useMemo(() => forgotPasswordSchema(t), [t])
  const { register, handleSubmit, formState } = useForm<ForgotPasswordForm>({ resolver: zodResolver(schema), defaultValues: { email: '' } })
  const mutation = useMutation({ mutationFn: (email: string) => authenticationService.forgotPassword(email), onSuccess: (_, email) => setSentTo(email) })
  const Back = i18n.dir() === 'rtl' ? ArrowRight : ArrowLeft

  return (
    <div>
      <Link to="/login" className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground">
        <Back className="size-4" />
        {t('backToLogin')}
      </Link>
      {sentTo ? (
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
            <MailCheck className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">{t('forgot.sentTitle')}</h1>
          <p className="mt-2 text-muted">{t('forgot.sentText', { email: sentTo })}</p>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('forgot.title')}</h1>
          <p className="mt-2 text-muted">{t('forgot.subtitle')}</p>
          <form onSubmit={handleSubmit((values) => mutation.mutate(values.email.trim()))} noValidate className="mt-8 space-y-5">
            <FormField label={t('fields.email')} error={formState.errors.email?.message} required>
              <Input type="email" autoComplete="email" dir="ltr" startIcon={<Mail className="size-4" />} {...register('email')} />
            </FormField>
            <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>
              {t('forgot.submit')}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

export default ForgotPasswordPage
