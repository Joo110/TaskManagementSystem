import type { GitProvider, PullRequestState, RepositoryConnectionStatus } from '@/shared/constants/enums'
import type { PageRequest } from '@/shared/types/api'

export interface Repository {
  id: string
  name: string
  provider: GitProvider
  url: string
  providerPath: string
  projectId: string
  projectName: string
  defaultBranch: string
  description: string | null
  connectionStatus: RepositoryConnectionStatus
  connectionError: string | null
  lastSyncedAt: string | null
  hasAccessToken: boolean
  hasWebhookSecret: boolean
  webhookPath: string
  createdAt: string
}

export interface Branch {
  id: string
  name: string
  lastCommitSha: string | null
  updatedAt: string
}

export interface Commit {
  id: string
  sha: string
  message: string
  authorName: string
  authorEmail: string | null
  branch: string | null
  committedAt: string
  url: string | null
  taskKeys: string[]
}

export interface PullRequestReview {
  reviewer: string
  state: string
  submittedAt: string
}

export interface PullRequest {
  id: string
  number: number
  title: string
  sourceBranch: string
  targetBranch: string
  authorLogin: string | null
  url: string | null
  state: PullRequestState
  openedAt: string
  mergedAt: string | null
  closedAt: string | null
  reviews: PullRequestReview[]
  taskKeys: string[]
}

export interface RepositoryActivity {
  recentCommits: Commit[]
  recentPullRequests: PullRequest[]
}

export interface RepositorySyncResult {
  branches: number
  commits: number
  pullRequests: number
  linkedTasks: number
  syncedAt: string
}

export interface RepositoryQuery extends PageRequest {
  projectId?: string
  provider?: GitProvider
  connectionStatus?: RepositoryConnectionStatus
}

export interface CreateRepositoryRequest {
  name: string
  provider: GitProvider
  url: string
  projectId: string
  defaultBranch: string | null
  description: string | null
  accessToken: string | null
  webhookSecret: string | null
}

export interface UpdateRepositoryRequest {
  name: string
  projectId: string
  defaultBranch: string
  description: string | null
  accessToken: string | null
  removeAccessToken: boolean
  webhookSecret: string | null
}
