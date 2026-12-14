import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Ban, Hourglass, ListTodo, Pencil, Power, PowerOff, UserMinus, UserPlus, Users } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable } from '@/shared/components/DataTable'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { StatCard } from '@/shared/components/StatCard'
import { BarChartCard } from '@/shared/components/Charts'
import { CardSkeleton, EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { EmployeeMultiSelect } from '@/shared/components/EntitySelects'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { TeamFormDialog } from '@/features/teams/components/TeamFormDialog'
import { useTeam, useTeamAssignments, useTeamMembers, useTeamMembership, useTeamStatus, useTeamWorkload } from '@/features/teams/hooks/useTeams'
import { DueDate, TaskKey } from '@/features/tasks/components/TaskBadges'
import { useCan } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatHours, formatNumber } from '@/shared/utils/format'
import type { LookupOption } from '@/shared/services/lookups'
import type { EmployeeListItem } from '@/features/employees/types'

const TeamDetailsPage = () => {
  const { t } = useTranslation('teams')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const canManage = useCan(Permissions.Teams.Manage)
  const { data: team, isLoading, error, refetch } = useTeam(id)
  const tabs = [
    { key: 'members', label: t('tabs.members'), count: team?.memberCount },
    { key: 'workload', label: t('tabs.workload') },
    { key: 'assignments', label: t('tabs.assignments') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'members')
  const members = useTeamMembers(id, tab === 'members')
  const workload = useTeamWorkload(id, tab === 'workload')
  const assignments = useTeamAssignments(id, tab === 'assignments')
  const status = useTeamStatus(id)
  const { add, remove } = useTeamMembership(id)
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newMembers, setNewMembers] = useState<LookupOption[]>([])
  const [removing, setRemoving] = useState<EmployeeListItem | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !team) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div>
      <PageHeader
        title={team.name}
        description={team.description ?? undefined}
        breadcrumbs={[{ label: t('title'), to: '/teams' }, { label: team.name }]}
        meta={
          <>
            {team.isActive ? <Badge tone="success" dot>{t('common:states.active')}</Badge> : <Badge dot>{t('common:states.inactive')}</Badge>}
            <Link to={`/departments/${team.departmentId}`} className="text-sm text-primary hover:underline">
              {team.departmentName}
            </Link>
          </>
        }
        actions={
          canManage && (
            <>
              {team.isActive ? (
                <Button variant="outline" icon={<PowerOff className="size-4" />} onClick={() => setConfirmDeactivate(true)}>
                  {t('common:actions.deactivate')}
                </Button>
              ) : (
                <Button variant="outline" icon={<Power className="size-4" />} onClick={() => status.mutate(true)} loading={status.isPending}>
                  {t('common:actions.activate')}
                </Button>
              )}
              <Button icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>
                {t('common:actions.edit')}
              </Button>
            </>
          )
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardBody>
            <p className="mb-2 text-sm font-medium text-muted">{t('fields.leader')}</p>
            {team.leaderId ? (
              <Link to={`/employees/${team.leaderId}`}>
                <AvatarWithName name={team.leaderName} size="md" />
              </Link>
            ) : (
              <p className="text-sm text-subtle">{t('noLeader')}</p>
            )}
          </CardBody>
        </Card>
        <StatCard label={t('fields.members')} value={formatNumber(team.memberCount)} icon={<Users className="size-5" />} />
        <StatCard label={t('fields.department')} value={<span className="text-lg">{team.departmentName}</span>} icon={<Users className="size-5" />} tone="accent" />
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'members' && (
        <Card>
          <CardHeader title={t('tabs.members')} actions={canManage && team.isActive && <Button size="sm" icon={<UserPlus className="size-4" />} onClick={() => setAdding(true)}>{t('addMembers')}</Button>} />
          <DataTable
            rows={members.data}
            rowKey={(row) => row.id}
            loading={members.isLoading}
            error={members.error}
            onRetry={() => void members.refetch()}
            empty={<EmptyState compact icon={<Users className="size-5" />} title={t('noMembers')} />}
            columns={[
              { key: 'name', header: t('employees:fields.fullName'), cell: (row) => <Link to={`/employees/${row.id}`}><AvatarWithName name={row.fullName} subtitle={row.jobTitle} fileId={row.profileImageFileId} /></Link> },
              { key: 'role', header: t('memberRole'), cell: (row) => (row.id === team.leaderId ? <Badge tone="primary">{t('fields.leader')}</Badge> : <span className="text-muted">{t('member')}</span>) },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="EmploymentStatus" value={row.employmentStatus} />, hideBelow: 'md' },
              ...(canManage
                ? [{ key: 'actions', header: '', align: 'end' as const, cell: (row: EmployeeListItem) => <Button variant="ghost" size="icon-sm" onClick={() => setRemoving(row)} aria-label={t('removeMember')} title={t('removeMember')} className="hover:text-danger"><UserMinus className="size-4" /></Button> }]
                : []),
            ]}
          />
        </Card>
      )}
      {tab === 'workload' &&
        (workload.isLoading ? (
          <CardSkeleton rows={6} />
        ) : workload.error ? (
          <ErrorState error={workload.error} onRetry={() => void workload.refetch()} />
        ) : workload.data ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label={t('workload.open')} value={formatNumber(workload.data.openTasks)} icon={<ListTodo className="size-5" />} />
              <StatCard label={t('workload.overdue')} value={formatNumber(workload.data.overdueTasks)} icon={<AlertTriangle className="size-5" />} tone={workload.data.overdueTasks > 0 ? 'danger' : 'neutral'} />
              <StatCard label={t('workload.blocked')} value={formatNumber(workload.data.blockedTasks)} icon={<Ban className="size-5" />} tone={workload.data.blockedTasks > 0 ? 'warning' : 'neutral'} />
              <StatCard label={t('workload.estimated')} value={formatHours(workload.data.estimatedOpenHours)} icon={<Hourglass className="size-5" />} tone="info" />
            </div>
            <Card>
              <CardHeader title={t('workload.perMember')} />
              <CardBody>
                {workload.data.members.length === 0 ? (
                  <EmptyState compact title={t('noMembers')} />
                ) : (
                  <BarChartCard
                    data={workload.data.members.map((member) => ({ name: member.fullName, inProgress: member.inProgressTasks, review: member.inReviewTasks + member.testingTasks, toDo: member.toDoTasks, blocked: member.blockedTasks }))}
                    xKey="name"
                    layout="vertical"
                    height={Math.max(220, workload.data.members.length * 44)}
                    series={[
                      { key: 'toDo', label: t('workload.toDo'), stackId: 'a' },
                      { key: 'inProgress', label: t('workload.inProgress'), stackId: 'a' },
                      { key: 'review', label: t('workload.review'), stackId: 'a' },
                      { key: 'blocked', label: t('workload.blocked'), stackId: 'a' },
                    ]}
                  />
                )}
              </CardBody>
            </Card>
          </div>
        ) : null)}
      {tab === 'assignments' &&
        (assignments.isLoading ? (
          <SkeletonLines lines={8} />
        ) : assignments.error ? (
          <ErrorState error={assignments.error} onRetry={() => void assignments.refetch()} />
        ) : assignments.data ? (
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader title={t('assignments.projects')} />
              <DataTable
                rows={assignments.data.projects}
                rowKey={(row) => row.id}
                onRowClick={(row) => navigate(`/projects/${row.id}`)}
                empty={<EmptyState compact title={t('assignments.noProjects')} />}
                columns={[
                  { key: 'name', header: t('projects:fields.name'), cell: (row) => <div><p className="font-medium">{row.name}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.code}</p></div> },
                  { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="ProjectStatus" value={row.status} /> },
                  { key: 'progress', header: t('projects:fields.progress'), cell: (row) => <ProgressBar value={row.progressPercentage} showLabel className="w-28" /> },
                ]}
              />
            </Card>
            <Card>
              <CardHeader title={t('assignments.tasks')} />
              <DataTable
                rows={assignments.data.tasks}
                rowKey={(row) => row.id}
                onRowClick={(row) => navigate(`/tasks/${row.id}`)}
                empty={<EmptyState compact title={t('assignments.noTasks')} />}
                columns={[
                  { key: 'task', header: t('tasks:fields.title'), cell: (row) => <div className="max-w-xs"><TaskKey value={row.key} /><p className="truncate font-medium">{row.title}</p></div> },
                  { key: 'assignee', header: t('tasks:fields.assignee'), cell: (row) => row.assigneeName ?? <span className="text-subtle">{t('common:states.unassigned')}</span>, hideBelow: 'md' },
                  { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="WorkTaskStatus" value={row.status} /> },
                  { key: 'due', header: t('tasks:fields.dueDate'), cell: (row) => <DueDate value={row.dueDate} overdue={Boolean(row.dueDate && Date.parse(row.dueDate) < Date.now())} />, hideBelow: 'lg' },
                ]}
              />
            </Card>
          </div>
        ) : null)}
      <TeamFormDialog open={editing} onClose={() => setEditing(false)} team={team} />
      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title={t('addMembers')}
        description={t('addMembersHint')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              loading={add.isPending}
              disabled={newMembers.length === 0}
              onClick={() =>
                add.mutate(
                  newMembers.map((member) => member.id),
                  {
                    onSuccess: () => {
                      setAdding(false)
                      setNewMembers([])
                    },
                  },
                )
              }
            >
              {t('common:actions.add')}
            </Button>
          </>
        }
      >
        <EmployeeMultiSelect value={newMembers} onChange={setNewMembers} excludeIds={members.data?.map((member) => member.id)} max={100} />
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })}
        loading={remove.isPending}
        title={t('removeMember')}
        description={t('removeConfirm', { name: removing?.fullName ?? '', team: team.name })}
        confirmLabel={t('common:actions.remove')}
      />
      <ConfirmDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={() => status.mutate(false, { onSuccess: () => setConfirmDeactivate(false) })}
        loading={status.isPending}
        title={t('deactivateTitle')}
        description={t('deactivateConfirm', { name: team.name })}
        confirmLabel={t('common:actions.deactivate')}
      />
    </div>
  )
}

export default TeamDetailsPage
