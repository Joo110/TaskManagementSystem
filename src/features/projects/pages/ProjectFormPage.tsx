import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/PageHeader'
import { CardSkeleton, ErrorState } from '@/shared/components/Feedback'
import { ProjectForm } from '@/features/projects/components/ProjectForm'
import { useProject, useSaveProject } from '@/features/projects/hooks/useProjects'
import { toast } from '@/shared/services/toast'
import { describeError } from '@/shared/services/errorMessages'
import { isApiError } from '@/shared/services/apiError'
import type { SaveProjectRequest } from '@/features/projects/types'

const ProjectFormPage = () => {
  const { t } = useTranslation('projects')
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: project, isLoading, error, refetch } = useProject(id)
  const save = useSaveProject(id)
  const title = id ? t('editTitle') : t('createTitle')
  const onSubmit = async (request: SaveProjectRequest) => {
    try {
      const saved = await save.mutateAsync(request)
      navigate(`/projects/${saved.id}`)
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
      <PageHeader title={title} breadcrumbs={[{ label: t('title'), to: '/projects' }, ...(project ? [{ label: project.name, to: `/projects/${project.id}` }] : []), { label: title }]} />
      {id && isLoading ? <CardSkeleton rows={8} /> : id && error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ProjectForm project={project} submitting={save.isPending} onSubmit={onSubmit} onCancel={() => navigate(id ? `/projects/${id}` : '/projects')} />}
    </div>
  )
}

export default ProjectFormPage
