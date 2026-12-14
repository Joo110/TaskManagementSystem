import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Archive, ArchiveRestore, CalendarDays, FileSignature, FolderKanban, Globe, Mail, MapPin, MessageSquareText, Pencil, Phone, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { DataTable } from '@/shared/components/DataTable'
import { CardSkeleton, DescriptionList, EmptyState, ErrorState, ProgressBar, SkeletonLines } from '@/shared/components/Feedback'
import { ConfirmDialog } from '@/shared/components/Overlay'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { Textarea } from '@/shared/components/Inputs'
import { FormField } from '@/shared/components/FormField'
import { Timeline } from '@/shared/components/Timeline'
import { Pagination } from '@/shared/components/Pagination'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { ContractDialog } from '@/features/clients/components/ContractDialog'
import { useAddClientNote, useClient, useClientArchive, useClientContracts, useClientMeetings, useClientNotes, useClientProjects } from '@/features/clients/hooks/useClients'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { formatCurrency, formatDate, formatDateTime, formatNumber, formatRelative } from '@/shared/utils/format'
import type { ClientContract } from '@/features/clients/types'

const NotesTab = ({ clientId, canManage }: { clientId: string; canManage: boolean }) => {
  const { t } = useTranslation('clients')
  const [page, setPage] = useState(1)
  const notes = useClientNotes(clientId, { pageNumber: page, pageSize: 10 })
  const add = useAddClientNote(clientId)
  const schema = useMemo(() => z.object({ content: z.string().trim().min(1, t('validation:required')).max(4000, t('validation:maxLength', { max: 4000 })) }), [t])
  const { register, handleSubmit, reset, formState } = useForm<{ content: string }>({ resolver: zodResolver(schema), defaultValues: { content: '' } })
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <Card>
        <CardHeader title={t('notes.title')} description={t('notes.hint')} />
        <CardBody>
          {notes.isLoading ? (
            <SkeletonLines lines={5} />
          ) : notes.error ? (
            <ErrorState error={notes.error} onRetry={() => void notes.refetch()} compact />
          ) : !notes.data || notes.data.items.length === 0 ? (
            <EmptyState compact icon={<MessageSquareText className="size-5" />} title={t('notes.empty')} />
          ) : (
            <>
              <Timeline
                items={notes.data.items.map((note) => ({
                  id: note.id,
                  title: note.authorName,
                  time: <span title={formatDateTime(note.createdAt)}>{formatRelative(note.createdAt)}</span>,
                  description: <p className="whitespace-pre-wrap text-foreground">{note.content}</p>,
                  icon: <MessageSquareText className="size-4" />,
                  tone: 'primary' as const,
                }))}
              />
              <Pagination pageNumber={notes.data.pageNumber} pageSize={notes.data.pageSize} totalCount={notes.data.totalCount} totalPages={notes.data.totalPages} onPageChange={setPage} />
            </>
          )}
        </CardBody>
      </Card>
      {canManage && (
        <Card className="h-fit">
          <CardHeader title={t('notes.add')} />
          <CardBody>
            <form onSubmit={handleSubmit((values) => add.mutate(values.content, { onSuccess: () => reset({ content: '' }) }))} noValidate className="space-y-3">
              <FormField label={t('notes.content')} error={formState.errors.content?.message} required>
                <Textarea rows={5} {...register('content')} />
              </FormField>
              <Button type="submit" loading={add.isPending} className="w-full">
                {t('notes.save')}
              </Button>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

const ClientDetailsPage = () => {
  const { t } = useTranslation('clients')
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { can } = usePermissions()
  const canManage = can(Permissions.Clients.Manage)
  const { data: client, isLoading, error, refetch } = useClient(id)
  const archive = useClientArchive(id)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [contractDialog, setContractDialog] = useState<{ open: boolean; contract?: ClientContract }>({ open: false })
  const tabs = [
    { key: 'overview', label: t('tabs.overview') },
    { key: 'projects', label: t('tabs.projects'), count: client?.projectCount },
    { key: 'contracts', label: t('tabs.contracts'), count: client?.contractCount },
    { key: 'meetings', label: t('tabs.meetings'), hidden: !can(Permissions.Meetings.View) },
    { key: 'notes', label: t('tabs.notes') },
    { key: 'documents', label: t('tabs.documents') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'overview')
  const projects = useClientProjects(id, tab === 'projects' || tab === 'overview')
  const contracts = useClientContracts(id, tab === 'contracts' || tab === 'overview')
  const meetings = useClientMeetings(id, tab === 'meetings' && can(Permissions.Meetings.View))

  if (isLoading) return <CardSkeleton rows={6} />
  if (error || !client) return <ErrorState error={error} onRetry={() => void refetch()} />

  const activeContractsValue = (contracts.data ?? []).filter((contract) => contract.status === 'Active')
  const upcomingDeadlines = (projects.data ?? []).filter((project) => project.expectedEndDate && project.status !== 'Completed' && project.status !== 'Cancelled').sort((a, b) => (a.expectedEndDate ?? '').localeCompare(b.expectedEndDate ?? ''))

  return (
    <div>
      <PageHeader
        title={client.companyName}
        description={client.industry ?? undefined}
        breadcrumbs={[{ label: t('title'), to: '/clients' }, { label: client.companyName }]}
        meta={client.isArchived ? <Badge>{t('common:states.archived')}</Badge> : <StatusBadge type="ClientStatus" value={client.status} />}
        actions={
          canManage && (
            <>
              <Button variant="outline" icon={client.isArchived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />} onClick={() => (client.isArchived ? archive.mutate(false) : setConfirmArchive(true))} loading={archive.isPending}>
                {client.isArchived ? t('common:actions.restore') : t('common:actions.archive')}
              </Button>
              {!client.isArchived && (
                <ButtonLink to={`/clients/${id}/edit`} icon={<Pencil className="size-4" />}>
                  {t('common:actions.edit')}
                </ButtonLink>
              )}
            </>
          )
        }
      />
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'overview' && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card>
              <CardHeader title={t('sections.contact')} />
              <CardBody>
                <DescriptionList
                  items={[
                    { label: t('fields.contactPerson'), value: client.contactPerson ?? '—' },
                    { label: t('fields.email'), value: client.email ? <a href={`mailto:${client.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline" dir="ltr"><Mail className="size-3.5" />{client.email}</a> : '—' },
                    { label: t('fields.phone'), value: client.phone ? <a href={`tel:${client.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline" dir="ltr"><Phone className="size-3.5" />{client.phone}</a> : '—' },
                    { label: t('fields.website'), value: client.website ? <a href={client.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline" dir="ltr"><Globe className="size-3.5" />{client.website}</a> : '—' },
                    { label: t('fields.address'), value: client.address ? <span className="inline-flex gap-1.5"><MapPin className="mt-0.5 size-3.5 shrink-0" />{client.address}</span> : '—', wide: true },
                    { label: t('fields.notes'), value: <span className="whitespace-pre-wrap">{client.notes ?? '—'}</span>, wide: true },
                  ]}
                />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title={t('sections.deadlines')} icon={<CalendarDays className="size-4" />} />
              <CardBody>
                {projects.isLoading ? (
                  <SkeletonLines lines={3} />
                ) : upcomingDeadlines.length === 0 ? (
                  <EmptyState compact title={t('noDeadlines')} />
                ) : (
                  <ul className="divide-y divide-border">
                    {upcomingDeadlines.slice(0, 6).map((project) => (
                      <li key={project.id} className="flex items-center justify-between gap-3 py-2.5">
                        <Link to={`/projects/${project.id}`} className="min-w-0 truncate font-medium hover:text-primary">
                          {project.name}
                        </Link>
                        <span className="text-sm whitespace-nowrap text-muted">{formatDate(project.expectedEndDate)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardBody>
            </Card>
          </div>
          <div className="space-y-6">
            <Card>
              <CardBody className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted">{t('fields.projects')}</p>
                  <p className="num mt-1 text-2xl font-bold">{formatNumber(client.projectCount)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted">{t('fields.contracts')}</p>
                  <p className="num mt-1 text-2xl font-bold">{formatNumber(client.contractCount)}</p>
                </div>
                <div className="col-span-2 border-t border-border pt-4">
                  <p className="text-sm text-muted">{t('activeContracts')}</p>
                  {activeContractsValue.length === 0 ? (
                    <p className="mt-1 text-sm text-subtle">{t('noActiveContracts')}</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {activeContractsValue.map((contract) => (
                        <li key={contract.id} className="flex justify-between gap-2 text-sm">
                          <span className="truncate">{contract.title}</span>
                          <span className="num font-semibold">{formatCurrency(contract.value, contract.currency)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <DescriptionList
                  columns={1}
                  items={[
                    { label: t('common:fields.createdAt'), value: formatDateTime(client.createdAt) },
                    { label: t('common:fields.updatedAt'), value: formatDateTime(client.updatedAt) },
                    { label: t('archivedAt'), value: formatDateTime(client.archivedAt), hidden: !client.archivedAt },
                  ]}
                />
              </CardBody>
            </Card>
          </div>
        </div>
      )}
      {tab === 'projects' && (
        <Card>
          <DataTable
            rows={projects.data}
            rowKey={(row) => row.id}
            loading={projects.isLoading}
            error={projects.error}
            onRetry={() => void projects.refetch()}
            onRowClick={(row) => navigate(`/projects/${row.id}`)}
            empty={<EmptyState compact icon={<FolderKanban className="size-5" />} title={t('noProjects')} />}
            columns={[
              { key: 'name', header: t('projects:fields.name'), cell: (row) => <div><p className="font-medium">{row.name}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.code}</p></div> },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="ProjectStatus" value={row.status} /> },
              { key: 'progress', header: t('projects:fields.progress'), cell: (row) => <ProgressBar value={row.progressPercentage} showLabel className="w-32" /> },
              { key: 'start', header: t('projects:fields.startDate'), cell: (row) => formatDate(row.startDate), hideBelow: 'lg' },
              { key: 'end', header: t('projects:fields.expectedEndDate'), cell: (row) => formatDate(row.expectedEndDate), hideBelow: 'md' },
            ]}
          />
        </Card>
      )}
      {tab === 'contracts' && (
        <Card>
          <CardHeader title={t('tabs.contracts')} description={t('contracts.hint')} actions={canManage && !client.isArchived && <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setContractDialog({ open: true })}>{t('contracts.add')}</Button>} />
          <DataTable
            rows={contracts.data}
            rowKey={(row) => row.id}
            loading={contracts.isLoading}
            error={contracts.error}
            onRetry={() => void contracts.refetch()}
            empty={<EmptyState compact icon={<FileSignature className="size-5" />} title={t('contracts.empty')} />}
            columns={[
              { key: 'title', header: t('contracts.title'), cell: (row) => <div><p className="font-medium">{row.title}</p><p className="font-mono text-2xs text-subtle" dir="ltr">{row.contractNumber}</p></div> },
              { key: 'period', header: t('contracts.period'), cell: (row) => `${formatDate(row.startDate)} – ${row.endDate ? formatDate(row.endDate) : t('contracts.openEnded')}`, hideBelow: 'md' },
              { key: 'value', header: t('contracts.value'), cell: (row) => <span className="num font-semibold">{formatCurrency(row.value, row.currency)}</span> },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="ContractStatus" value={row.status} /> },
              ...(canManage ? [{ key: 'actions', header: '', align: 'end' as const, cell: (row: ClientContract) => <Button variant="ghost" size="icon-sm" onClick={() => setContractDialog({ open: true, contract: row })} aria-label={t('common:actions.edit')}><Pencil className="size-4" /></Button> }] : []),
            ]}
          />
        </Card>
      )}
      {tab === 'meetings' && (
        <Card>
          <DataTable
            rows={meetings.data}
            rowKey={(row) => row.id}
            loading={meetings.isLoading}
            error={meetings.error}
            onRetry={() => void meetings.refetch()}
            onRowClick={(row) => navigate(`/meetings/${row.id}`)}
            empty={<EmptyState compact icon={<CalendarDays className="size-5" />} title={t('noMeetings')} />}
            columns={[
              { key: 'title', header: t('meetings:fields.title'), cell: (row) => <span className="font-medium">{row.title}</span> },
              { key: 'when', header: t('meetings:fields.startsAt'), cell: (row) => formatDateTime(row.startsAt) },
              { key: 'organizer', header: t('meetings:fields.organizer'), cell: (row) => row.organizerName, hideBelow: 'md' },
              { key: 'status', header: t('common:fields.status'), cell: (row) => <StatusBadge type="MeetingStatus" value={row.status} /> },
            ]}
          />
        </Card>
      )}
      {tab === 'notes' && <NotesTab clientId={id} canManage={canManage} />}
      {tab === 'documents' && (
        <Card>
          <CardBody>
            <AttachmentsPanel ownerType="Client" ownerId={id} canUpload={canManage} canManage={canManage} />
          </CardBody>
        </Card>
      )}
      <ContractDialog clientId={id} contract={contractDialog.contract} open={contractDialog.open} onClose={() => setContractDialog({ open: false })} />
      <ConfirmDialog
        open={confirmArchive}
        onClose={() => setConfirmArchive(false)}
        onConfirm={() => archive.mutate(true, { onSuccess: () => setConfirmArchive(false) })}
        loading={archive.isPending}
        title={t('archiveTitle')}
        description={t('archiveConfirm', { name: client.companyName })}
        confirmLabel={t('common:actions.archive')}
      />
    </div>
  )
}

export default ClientDetailsPage
