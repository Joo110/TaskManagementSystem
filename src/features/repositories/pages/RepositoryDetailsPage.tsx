import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Copy, ExternalLink, GitBranch, Pencil, RefreshCw, Unplug, Webhook } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { DataTable } from '@/shared/components/DataTable'
import { CardSkeleton, DescriptionList, EmptyState, ErrorState, SkeletonLines } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { Select } from '@/shared/components/Inputs'
import { Pagination } from '@/shared/components/Pagination'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { EditRepositoryDialog } from '@/features/repositories/components/RepositoryDialogs'
import { CommitRow, PullRequestRow } from '@/features/repositories/components/CodeLists'
import { useBranches, useCommits, usePullRequests, useRepository, useRepositoryActions, useRepositoryActivity } from '@/features/repositories/hooks/useRepositories'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { pullRequestStates, type PullRequestState } from '@/shared/constants/enums'
import { env } from '@/app/config/env'
import { toast } from '@/shared/services/toast'
import { formatDateTime, formatNumber, formatRelative } from '@/shared/utils/format'

const RepositoryDetailsPage = () => {
  const { t } = useTranslation('repositories')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const canManage = useCan(Permissions.Repositories.Manage)
  const { data: repository, isLoading, error, refetch } = useRepository(id)
  const actions = useRepositoryActions(id)
  const [editing, setEditing] = useState(false)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const [branch, setBranch] = useState('')
  const [prState, setPrState] = useState('')
  const [commitPage, setCommitPage] = useState(1)
  const [prPage, setPrPage] = useState(1)
  const tabs = [
    { key: 'activity', label: t('tabs.activity') },
    { key: 'commits', label: t('tabs.commits') },
    { key: 'pulls', label: t('tabs.pulls') },
    { key: 'branches', label: t('tabs.branches') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'activity')
  const activity = useRepositoryActivity(id, tab === 'activity')
  const branches = useBranches(id, tab === 'branches' || tab === 'commits')
  const commits = useCommits(id, { pageNumber: commitPage, pageSize: 25 }, branch || undefined, tab === 'commits')
  const pulls = usePullRequests(id, { pageNumber: prPage, pageSize: 25 }, (prState || undefined) as PullRequestState | undefined, tab === 'pulls')

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !repository) return <ErrorState error={error} onRetry={() => void refetch()} />

  const webhookUrl = `${env.apiBaseUrl || window.location.origin}${repository.webhookPath}`
  const disconnected = repository.connectionStatus === 'Disconnected'

  return (
    <div>
      <PageHeader
        title={repository.name}
        description={repository.description ?? undefined}
        breadcrumbs={[{ label: t('title'), to: '/repositories' }, { label: repository.name }]}
        meta={
          <>
            <Badge>{repository.provider}</Badge>
            <StatusBadge type="RepositoryConnectionStatus" value={repository.connectionStatus} />
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-2xs text-primary hover:underline" dir="ltr">
              {repository.providerPath}
              <ExternalLink className="size-3" />
            </a>
          </>
        }
        actions={
          canManage && !disconnected && (
            <>
              <Button
                variant="outline"
                icon={<RefreshCw className="size-4" />}
                loading={actions.sync.isPending}
                onClick={() => actions.sync.mutate(undefined, { onSuccess: (result) => toast.success(t('messages.synced'), t('messages.syncSummary', { branches: result.branches, commits: result.commits, pulls: result.pullRequests, tasks: result.linkedTasks })) })}
              >
                {t('sync')}
              </Button>
              <Button variant="outline" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
                {t('common:actions.edit')}
              </Button>
              <Button variant="ghost" icon={<Unplug className="size-4" />} onClick={() => setConfirmDisconnect(true)} className="text-danger hover:bg-danger-soft hover:text-danger">
                {t('disconnect')}
              </Button>
            </>
          )
        }
      />
      {repository.connectionError && (
        <div className="mb-6 rounded-xl border border-danger/25 bg-danger-soft p-4 text-sm text-danger">
          <p className="font-semibold">{t('connectionError')}</p>
          <p className="mt-1 break-words">{repository.connectionError}</p>
        </div>
      )}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t('sections.details')} />
          <CardBody>
            <DescriptionList
              items={[
                { label: t('fields.project'), value: <Link to={`/projects/${repository.projectId}`} className="text-primary hover:underline">{repository.projectName}</Link> },
                { label: t('fields.defaultBranch'), value: <span className="font-mono" dir="ltr">{repository.defaultBranch}</span> },
                { label: t('fields.lastSynced'), value: repository.lastSyncedAt ? formatDateTime(repository.lastSyncedAt) : t('neverSynced') },
                { label: t('fields.accessToken'), value: repository.hasAccessToken ? <Badge tone="success">{t('stored')}</Badge> : <Badge>{t('notStored')}</Badge> },
              ]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={t('sections.webhook')} icon={<Webhook className="size-4" />} description={t('webhookHint')} />
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 p-2.5">
              <code className="min-w-0 flex-1 truncate text-2xs" dir="ltr">{webhookUrl}</code>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t('copy')}
                onClick={() =>
                  void navigator.clipboard.writeText(webhookUrl).then(
                    () => toast.success(t('copied')),
                    () => toast.error(t('copyFailed')),
                  )
                }
              >
                <Copy className="size-4" />
              </Button>
            </div>
            <p className="text-2xs text-muted">{repository.hasWebhookSecret ? t('webhookSecured') : t('webhookUnsecured')}</p>
          </CardBody>
        </Card>
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'activity' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader title={t('recentCommits')} />
            {activity.isLoading ? <CardBody><SkeletonLines lines={5} /></CardBody> : activity.error ? <ErrorState error={activity.error} compact /> : activity.data && activity.data.recentCommits.length > 0 ? <ul className="divide-y divide-border">{activity.data.recentCommits.map((commit) => <CommitRow key={commit.id} commit={commit} />)}</ul> : <EmptyState compact title={t('noCommits')} description={t('syncHint')} />}
          </Card>
          <Card>
            <CardHeader title={t('recentPulls')} />
            {activity.isLoading ? <CardBody><SkeletonLines lines={5} /></CardBody> : activity.data && activity.data.recentPullRequests.length > 0 ? <ul className="divide-y divide-border">{activity.data.recentPullRequests.map((pr) => <PullRequestRow key={pr.id} pr={pr} />)}</ul> : <EmptyState compact title={t('noPulls')} />}
          </Card>
        </div>
      )}
      {tab === 'commits' && (
        <Card>
          <CardHeader
            title={t('tabs.commits')}
            description={commits.data ? t('totalCount', { count: commits.data.totalCount }) : undefined}
            actions={
              <div className="w-56">
                <Select aria-label={t('fields.branch')} value={branch} onChange={(event) => { setBranch(event.target.value); setCommitPage(1) }} placeholder={t('allBranches')} options={(branches.data ?? []).map((item) => ({ value: item.name, label: item.name }))} dir="ltr" />
              </div>
            }
          />
          {commits.isLoading ? <CardBody><SkeletonLines lines={8} /></CardBody> : commits.error ? <ErrorState error={commits.error} onRetry={() => void commits.refetch()} compact /> : commits.data && commits.data.items.length > 0 ? (
            <>
              <ul className="divide-y divide-border">{commits.data.items.map((commit) => <CommitRow key={commit.id} commit={commit} />)}</ul>
              <Pagination pageNumber={commits.data.pageNumber} pageSize={commits.data.pageSize} totalCount={commits.data.totalCount} totalPages={commits.data.totalPages} onPageChange={setCommitPage} />
            </>
          ) : <EmptyState compact title={t('noCommits')} />}
        </Card>
      )}
      {tab === 'pulls' && (
        <Card>
          <CardHeader
            title={t('tabs.pulls')}
            actions={
              <div className="w-44">
                <Select aria-label={t('fields.state')} value={prState} onChange={(event) => { setPrState(event.target.value); setPrPage(1) }} placeholder={t('common:states.all')} options={pullRequestStates.map((value) => ({ value, label: te(`PullRequestState.${value}`) }))} />
              </div>
            }
          />
          {pulls.isLoading ? <CardBody><SkeletonLines lines={8} /></CardBody> : pulls.error ? <ErrorState error={pulls.error} onRetry={() => void pulls.refetch()} compact /> : pulls.data && pulls.data.items.length > 0 ? (
            <>
              <ul className="divide-y divide-border">{pulls.data.items.map((pr) => <PullRequestRow key={pr.id} pr={pr} />)}</ul>
              <Pagination pageNumber={pulls.data.pageNumber} pageSize={pulls.data.pageSize} totalCount={pulls.data.totalCount} totalPages={pulls.data.totalPages} onPageChange={setPrPage} />
            </>
          ) : <EmptyState compact title={t('noPulls')} />}
        </Card>
      )}
      {tab === 'branches' && (
        <Card>
          <DataTable
            rows={branches.data}
            rowKey={(row) => row.id}
            loading={branches.isLoading}
            error={branches.error}
            onRetry={() => void branches.refetch()}
            empty={<EmptyState compact icon={<GitBranch className="size-5" />} title={t('noBranches')} />}
            columns={[
              { key: 'name', header: t('fields.branch'), cell: (row) => <span className="inline-flex items-center gap-2 font-mono text-sm" dir="ltr"><GitBranch className="size-4 text-subtle" />{row.name}{row.name === repository.defaultBranch && <Badge tone="primary">{t('default')}</Badge>}</span> },
              { key: 'sha', header: t('fields.lastCommit'), cell: (row) => <span className="font-mono text-2xs text-muted" dir="ltr">{row.lastCommitSha?.slice(0, 10) ?? '—'}</span> },
              { key: 'updated', header: t('fields.updated'), cell: (row) => formatRelative(row.updatedAt) },
            ]}
          />
          {branches.data && <p className="border-t border-border px-5 py-3 text-2xs text-muted">{t('branchCount', { count: branches.data.length, formatted: formatNumber(branches.data.length) })}</p>}
        </Card>
      )}
      <EditRepositoryDialog repository={repository} open={editing} onClose={() => setEditing(false)} />
      <ConfirmDialog
        open={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={() => actions.disconnect.mutate(undefined, { onSuccess: () => setConfirmDisconnect(false) })}
        loading={actions.disconnect.isPending}
        title={t('disconnectTitle')}
        description={t('disconnectConfirm', { name: repository.name })}
        confirmLabel={t('disconnect')}
      />
    </div>
  )
}

export default RepositoryDetailsPage
