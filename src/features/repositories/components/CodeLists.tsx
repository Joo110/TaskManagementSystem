import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ExternalLink, GitCommitHorizontal, GitPullRequest } from 'lucide-react'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import type { Commit, PullRequest } from '@/features/repositories/types'
import { formatDateTime, formatRelative } from '@/shared/utils/format'

const TaskKeys = ({ keys }: { keys: string[] }) => {
  if (keys.length === 0) return null
  return (
    <span className="flex flex-wrap gap-1">
      {keys.map((key) => (
        <Link key={key} to={`/tasks?q=${encodeURIComponent(key)}`} className="rounded bg-primary-soft px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold text-primary-soft-foreground hover:underline" dir="ltr">
          {key}
        </Link>
      ))}
    </span>
  )
}

export const CommitRow = ({ commit }: { commit: Commit }) => {
  const { t } = useTranslation('repositories')
  return (
    <li className="flex items-start gap-3 px-5 py-3.5">
      <GitCommitHorizontal className="mt-0.5 size-4 shrink-0 text-subtle" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium" title={commit.message}>
          {commit.message.split('\n')[0]}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-muted">
          <span className="font-mono" dir="ltr">{commit.sha.slice(0, 8)}</span>
          <span>{commit.authorName}</span>
          {commit.branch && <span className="font-mono" dir="ltr">{commit.branch}</span>}
          <time title={formatDateTime(commit.committedAt)}>{formatRelative(commit.committedAt)}</time>
          <TaskKeys keys={commit.taskKeys} />
        </div>
      </div>
      {commit.url && (
        <a href={commit.url} target="_blank" rel="noopener noreferrer" className="text-subtle hover:text-primary" aria-label={t('openExternal')}>
          <ExternalLink className="size-4" />
        </a>
      )}
    </li>
  )
}

export const PullRequestRow = ({ pr }: { pr: PullRequest }) => {
  const { t } = useTranslation('repositories')
  return (
    <li className="flex items-start gap-3 px-5 py-3.5">
      <GitPullRequest className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">
            <span className="text-muted">#{pr.number}</span> {pr.title}
          </p>
          <StatusBadge type="PullRequestState" value={pr.state} />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs text-muted">
          <span className="font-mono" dir="ltr">
            {pr.sourceBranch} → {pr.targetBranch}
          </span>
          {pr.authorLogin && <span dir="ltr">@{pr.authorLogin}</span>}
          <time title={formatDateTime(pr.openedAt)}>{t('openedAgo', { time: formatRelative(pr.openedAt) })}</time>
          {pr.mergedAt && <span>{t('mergedAt', { time: formatDateTime(pr.mergedAt) })}</span>}
          <TaskKeys keys={pr.taskKeys} />
        </div>
        {pr.reviews.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {pr.reviews.map((review, index) => (
              <Badge key={`${review.reviewer}-${index}`} tone={review.state.toUpperCase() === 'APPROVED' ? 'success' : review.state.toUpperCase().includes('CHANGES') ? 'danger' : 'neutral'}>
                {review.reviewer}: {review.state}
              </Badge>
            ))}
          </div>
        )}
      </div>
      {pr.url && (
        <a href={pr.url} target="_blank" rel="noopener noreferrer" className="text-subtle hover:text-primary" aria-label={t('openExternal')}>
          <ExternalLink className="size-4" />
        </a>
      )}
    </li>
  )
}
