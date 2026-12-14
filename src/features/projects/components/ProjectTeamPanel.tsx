import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Crown, UserMinus, UserPlus, Users, UsersRound, X } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { AvatarWithName } from '@/shared/components/Avatar'
import { Badge } from '@/shared/components/Badge'
import { DataTable } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { ConfirmDialog, Dialog } from '@/shared/components/Overlay'
import { FormField } from '@/shared/components/FormField'
import { Input } from '@/shared/components/Inputs'
import { EmployeeMultiSelect, EmployeeSelect, TeamMultiSelect } from '@/shared/components/EntitySelects'
import { useProjectActions } from '@/features/projects/hooks/useProjects'
import type { ProjectDetails, ProjectMember } from '@/features/projects/types'
import type { LookupOption } from '@/shared/services/lookups'
import { formatDate } from '@/shared/utils/format'

export const ProjectTeamPanel = ({ project, canAssign }: { project: ProjectDetails; canAssign: boolean }) => {
  const { t } = useTranslation('projects')
  const actions = useProjectActions(project.id)
  const [addingMembers, setAddingMembers] = useState(false)
  const [members, setMembers] = useState<LookupOption[]>([])
  const [role, setRole] = useState('')
  const [assigningTeams, setAssigningTeams] = useState(false)
  const [teams, setTeams] = useState<LookupOption[]>([])
  const [changingManager, setChangingManager] = useState(false)
  const [managerId, setManagerId] = useState<string | null>(project.managerId)
  const [removing, setRemoving] = useState<ProjectMember | null>(null)
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={t('team.manager')} icon={<Crown className="size-4" />} actions={canAssign && <Button size="sm" variant="outline" onClick={() => setChangingManager(true)}>{t('common:actions.change')}</Button>} />
        <CardBody>{project.managerId ? <Link to={`/employees/${project.managerId}`}><AvatarWithName name={project.managerName} size="md" /></Link> : <p className="text-sm text-subtle">{t('team.noManager')}</p>}</CardBody>
      </Card>
      <Card>
        <CardHeader title={t('team.members')} description={t('team.membersHint')} icon={<Users className="size-4" />} actions={canAssign && <Button size="sm" icon={<UserPlus className="size-4" />} onClick={() => setAddingMembers(true)}>{t('team.addMembers')}</Button>} />
        <DataTable
          rows={project.members}
          rowKey={(row) => row.employeeId}
          empty={<EmptyState compact icon={<Users className="size-5" />} title={t('team.noMembers')} />}
          columns={[
            { key: 'name', header: t('employees:fields.fullName'), cell: (row) => <Link to={`/employees/${row.employeeId}`}><AvatarWithName name={row.fullName} subtitle={row.jobTitle} /></Link> },
            { key: 'role', header: t('team.role'), cell: (row) => (row.employeeId === project.managerId ? <Badge tone="primary">{t('team.manager')}</Badge> : (row.role ?? <span className="text-subtle">—</span>)) },
            { key: 'joined', header: t('team.joined'), cell: (row) => formatDate(row.joinedAt), hideBelow: 'md' },
            ...(canAssign ? [{ key: 'actions', header: '', align: 'end' as const, cell: (row: ProjectMember) => <Button variant="ghost" size="icon-sm" onClick={() => setRemoving(row)} aria-label={t('team.removeMember')} title={t('team.removeMember')} className="hover:text-danger"><UserMinus className="size-4" /></Button> }] : []),
          ]}
        />
      </Card>
      <Card>
        <CardHeader title={t('team.teams')} description={t('team.teamsHint')} icon={<UsersRound className="size-4" />} actions={canAssign && <Button size="sm" variant="outline" icon={<UsersRound className="size-4" />} onClick={() => setAssigningTeams(true)}>{t('team.assignTeams')}</Button>} />
        <CardBody>
          {project.teams.length === 0 ? (
            <EmptyState compact title={t('team.noTeams')} />
          ) : (
            <ul className="flex flex-wrap gap-2">
              {project.teams.map((team) => (
                <li key={team.teamId} className="flex items-center gap-2 rounded-lg border border-border py-1.5 ps-3 pe-1.5">
                  <Link to={`/teams/${team.teamId}`} className="text-sm font-medium hover:text-primary">
                    {team.name}
                  </Link>
                  <span className="text-2xs text-subtle">{team.departmentName}</span>
                  {canAssign && (
                    <button type="button" onClick={() => actions.removeTeam.mutate(team.teamId)} className="rounded p-1 text-subtle hover:bg-danger-soft hover:text-danger" aria-label={t('team.removeTeam')}>
                      <X className="size-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
      <Dialog
        open={addingMembers}
        onClose={() => setAddingMembers(false)}
        title={t('team.addMembers')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAddingMembers(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              disabled={members.length === 0}
              loading={actions.addMembers.isPending}
              onClick={() =>
                actions.addMembers.mutate(
                  members.map((member) => ({ employeeId: member.id, role: role.trim() || null })),
                  {
                    onSuccess: () => {
                      setAddingMembers(false)
                      setMembers([])
                      setRole('')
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
        <div className="space-y-4">
          <FormField label={t('team.employees')} required>
            <EmployeeMultiSelect value={members} onChange={setMembers} excludeIds={project.members.map((member) => member.employeeId)} max={200} />
          </FormField>
          <FormField label={t('team.role')} hint={t('team.roleHint')}>
            <Input value={role} onChange={(event) => setRole(event.target.value)} maxLength={100} placeholder={t('team.rolePlaceholder')} />
          </FormField>
        </div>
      </Dialog>
      <Dialog
        open={assigningTeams}
        onClose={() => setAssigningTeams(false)}
        title={t('team.assignTeams')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAssigningTeams(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={teams.length === 0} loading={actions.assignTeams.isPending} onClick={() => actions.assignTeams.mutate(teams.map((team) => team.id), { onSuccess: () => { setAssigningTeams(false); setTeams([]) } })}>
              {t('common:actions.assign')}
            </Button>
          </>
        }
      >
        <TeamMultiSelect value={teams} onChange={setTeams} excludeIds={project.teams.map((team) => team.teamId)} max={50} />
      </Dialog>
      <Dialog
        open={changingManager}
        onClose={() => setChangingManager(false)}
        title={t('team.changeManager')}
        footer={
          <>
            <Button variant="outline" onClick={() => setChangingManager(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button disabled={!managerId || managerId === project.managerId} loading={actions.setManager.isPending} onClick={() => managerId && actions.setManager.mutate(managerId, { onSuccess: () => setChangingManager(false) })}>
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <EmployeeSelect value={managerId} onChange={setManagerId} selectedLabel={project.managerName} clearable={false} />
      </Dialog>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && actions.removeMember.mutate(removing.employeeId, { onSuccess: () => setRemoving(null) })}
        loading={actions.removeMember.isPending}
        title={t('team.removeMember')}
        description={t('team.removeConfirm', { name: removing?.fullName ?? '' })}
        confirmLabel={t('common:actions.remove')}
      />
    </div>
  )
}
