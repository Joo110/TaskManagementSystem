import { isRouteErrorResponse, useRouteError } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Compass, Lock, ServerCrash } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, ButtonLink, buttonClasses } from '@/shared/components/Button'

const StatusLayout = ({ icon, code, title, description, actions }: { icon: ReactNode; code: string; title: string; description: string; actions: ReactNode }) => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
    <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">{icon}</span>
    <p className="num text-sm font-semibold tracking-widest text-primary">{code}</p>
    <h1 className="mt-2 text-2xl font-bold">{title}</h1>
    <p className="mt-2 max-w-md text-muted">{description}</p>
    <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>
  </div>
)

export const NotFoundPage = () => {
  const { t } = useTranslation('errors')
  return (
    <StatusLayout
      icon={<Compass className="size-8" />}
      code="404"
      title={t('notFound.title')}
      description={t('notFound.description')}
      actions={
        <ButtonLink to="/">{t('backHome')}</ButtonLink>
      }
    />
  )
}

export const ForbiddenPage = () => {
  const { t } = useTranslation('errors')
  return (
    <StatusLayout
      icon={<Lock className="size-8" />}
      code="403"
      title={t('forbidden.title')}
      description={t('forbidden.description')}
      actions={
        <ButtonLink to="/">{t('backHome')}</ButtonLink>
      }
    />
  )
}

export const RouteErrorPage = () => {
  const { t } = useTranslation('errors')
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return (
    <StatusLayout
      icon={<ServerCrash className="size-8" />}
      code="500"
      title={t('unexpected.title')}
      description={t('unexpected.description')}
      actions={
        <>
          <Button onClick={() => window.location.reload()}>{t('reload')}</Button>
          <a href="/" className={buttonClasses('outline')}>
            {t('backHome')}
          </a>
        </>
      }
    />
  )
}
