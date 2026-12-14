import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { ClientForm } from '@/features/clients/components/ClientForm'
import { useClient, useSaveClient } from '@/features/clients/hooks/useClients'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'
import type { SaveClientRequest } from '@/features/clients/types'

const ClientFormPage = () => {
  const { t } = useTranslation('clients')
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: client, isLoading, error, refetch } = useClient(id)
  const save = useSaveClient(id)
  const title = id ? t('editTitle') : t('createTitle')
  const onSubmit = async (request: SaveClientRequest) => {
    try {
      const saved = await save.mutateAsync(request)
      navigate(`/clients/${saved.id}`)
    } catch (submitError) {
      if (!isApiError(submitError) || submitError.kind !== 'validation' || Object.keys(submitError.fieldErrors).length === 0) {
        const described = describeError(submitError)
        toast.error(described.title, described.description)
      }
      throw submitError
    }
  }
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/clients' }, ...(client ? [{ label: client.companyName, to: `/clients/${client.id}` }] : []), { label: title }]} />
      {id && isLoading ? <CardSkeleton rows={8} /> : id && error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ClientForm client={client} submitting={save.isPending} onSubmit={onSubmit} onCancel={() => navigate(id ? `/clients/${id}` : '/clients')} />}
    </div>
  )
}

export default ClientFormPage
