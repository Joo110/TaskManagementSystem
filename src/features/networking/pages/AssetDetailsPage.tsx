import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Pencil, UserCog } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button, ButtonLink } from '@/shared/components/Button'
import { Card, CardBody, CardHeader } from '@/shared/components/Card'
import { Badge } from '@/shared/components/Badge'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { CardSkeleton, DescriptionList, ErrorState } from '@/shared/components/Feedback'
import { Dialog } from '@/shared/components/Overlay'
import { DropdownMenu } from '@/shared/components/Popover'
import { FormField } from '@/shared/components/FormField'
import { Textarea } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { AttachmentsPanel } from '@/shared/components/Attachments'
import { DepartmentSelect, EmployeeSelect } from '@/shared/components/EntitySelects'
import { AssetTypeIcon } from '@/features/networking/components/AssetTypeIcon'
import { AssetHistoryPanel, CredentialsPanel, MaintenancePanel } from '@/features/networking/components/AssetPanels'
import { useAsset, useAssetActions } from '@/features/networking/hooks/useAssets'
import { usePermissions } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { assetStatuses, type AssetStatus } from '@/shared/constants/enums'
import { formatCurrency, formatDate, formatDateTime } from '@/shared/utils/format'

const AssetDetailsPage = () => {
  const { t } = useTranslation('assets')
  const { t: te } = useTranslation('enums')
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const canManage = can(Permissions.Assets.Manage)
  const { data: asset, isLoading, error, refetch } = useAsset(id)
  const actions = useAssetActions(id)
  const [assigning, setAssigning] = useState(false)
  const [assignee, setAssignee] = useState<string | null>(null)
  const [department, setDepartment] = useState<string | null>(null)
  const [assignNotes, setAssignNotes] = useState('')
  const [statusChange, setStatusChange] = useState<AssetStatus | null>(null)
  const [reason, setReason] = useState('')
  const tabs = [
    { key: 'overview', label: t('tabs.overview') },
    { key: 'maintenance', label: t('tabs.maintenance') },
    { key: 'history', label: t('tabs.history') },
    { key: 'credentials', label: t('tabs.credentials'), hidden: !can(Permissions.Assets.ViewCredentials) },
    { key: 'documents', label: t('tabs.documents') },
  ]
  const [tab, setTab] = useTabParam(tabs, 'overview')

  if (isLoading) return <CardSkeleton rows={8} />
  if (error || !asset) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div>
      <PageHeader
        title={asset.name}
        breadcrumbs={[{ label: t('title'), to: '/assets' }, { label: asset.name }]}
        leading={
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground sm:flex">
            <AssetTypeIcon type={asset.type} className="size-6" />
          </span>
        }
        meta={
          <>
            <Badge>{te(`AssetType.${asset.type}`)}</Badge>
            <StatusBadge type="AssetStatus" value={asset.status} />
            {asset.warrantyExpiresOn && <Badge tone={asset.isWarrantyActive ? 'success' : 'danger'}>{asset.isWarrantyActive ? t('warrantyActive') : t('warrantyExpired')}</Badge>}
          </>
        }
        actions={
          canManage && (
            <>
              <DropdownMenu
                trigger={({ toggle }) => (
                  <Button variant="outline" onClick={toggle}>
                    {t('changeStatus')}
                    <ChevronDown className="size-4" />
                  </Button>
                )}
                items={assetStatuses.filter((status) => status !== asset.status).map((status) => ({ key: status, label: te(`AssetStatus.${status}`), onSelect: () => setStatusChange(status) }))}
              />
              <Button variant="outline" icon={<UserCog className="size-4" />} onClick={() => { setAssignee(asset.assignedEmployeeId); setDepartment(asset.departmentId); setAssigning(true) }}>
                {t('assign')}
              </Button>
              <ButtonLink to={`/assets/${id}/edit`} icon={<Pencil className="size-4" />}>
                {t('common:actions.edit')}
              </ButtonLink>
            </>
          )
        }
      />
      <Tabs items={tabs} value={tab} onChange={setTab} className="mb-5" />
      {tab === 'overview' && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={t('sections.device')} />
            <CardBody>
              <DescriptionList
                items={[
                  { label: t('fields.manufacturer'), value: asset.manufacturer ?? '—' },
                  { label: t('fields.model'), value: asset.model ?? '—' },
                  { label: t('fields.serialNumber'), value: <span className="font-mono" dir="ltr">{asset.serialNumber ?? '—'}</span> },
                  { label: t('fields.location'), value: asset.location ?? '—' },
                  { label: t('fields.ipAddress'), value: <span className="font-mono" dir="ltr">{asset.ipAddress ?? '—'}</span> },
                  { label: t('fields.macAddress'), value: <span className="font-mono" dir="ltr">{asset.macAddress ?? '—'}</span> },
                  { label: t('fields.notes'), value: <span className="whitespace-pre-wrap">{asset.notes ?? '—'}</span>, wide: true },
                ]}
              />
            </CardBody>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader title={t('sections.assignment')} />
              <CardBody>
                <DescriptionList
                  columns={1}
                  items={[
                    { label: t('fields.assignedTo'), value: asset.assignedEmployeeId ? <Link to={`/employees/${asset.assignedEmployeeId}`} className="text-primary hover:underline">{asset.assignedEmployeeName}</Link> : t('unassigned') },
                    { label: t('fields.department'), value: asset.departmentName ?? '—' },
                  ]}
                />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title={t('sections.purchase')} />
              <CardBody>
                <DescriptionList
                  columns={1}
                  items={[
                    { label: t('fields.purchaseDate'), value: formatDate(asset.purchaseDate) },
                    { label: t('fields.purchaseCost'), value: <span className="num">{formatCurrency(asset.purchaseCost)}</span> },
                    { label: t('fields.warrantyExpiresOn'), value: formatDate(asset.warrantyExpiresOn) },
                    { label: t('common:fields.updatedAt'), value: formatDateTime(asset.updatedAt ?? asset.createdAt) },
                  ]}
                />
              </CardBody>
            </Card>
          </div>
        </div>
      )}
      {tab === 'maintenance' && <MaintenancePanel asset={asset} canManage={canManage} />}
      {tab === 'history' && <AssetHistoryPanel assetId={id} />}
      {tab === 'credentials' && <CredentialsPanel asset={asset} />}
      {tab === 'documents' && (
        <Card>
          <CardBody>
            <AttachmentsPanel ownerType="Asset" ownerId={id} canUpload={canManage} canManage={canManage} />
          </CardBody>
        </Card>
      )}
      <Dialog
        open={assigning}
        onClose={() => setAssigning(false)}
        title={t('assign')}
        description={t('assignHint')}
        footer={
          <>
            <Button variant="outline" onClick={() => setAssigning(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button loading={actions.assign.isPending} onClick={() => actions.assign.mutate({ employeeId: assignee, departmentId: department, notes: assignNotes.trim() || null }, { onSuccess: () => { setAssigning(false); setAssignNotes('') } })}>
              {t('common:actions.save')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label={t('fields.assignedTo')} hint={t('unassignHint')}>
            <EmployeeSelect value={assignee} onChange={setAssignee} selectedLabel={asset.assignedEmployeeName} />
          </FormField>
          <FormField label={t('fields.department')}>
            <DepartmentSelect value={department} onChange={setDepartment} selectedLabel={asset.departmentName} />
          </FormField>
          <FormField label={t('common:fields.notes')}>
            <Textarea rows={2} value={assignNotes} onChange={(event) => setAssignNotes(event.target.value)} maxLength={1000} />
          </FormField>
        </div>
      </Dialog>
      <Dialog
        open={statusChange !== null}
        onClose={() => setStatusChange(null)}
        title={t('changeStatus')}
        description={statusChange ? t('statusTo', { status: te(`AssetStatus.${statusChange}`) }) : undefined}
        footer={
          <>
            <Button variant="outline" onClick={() => setStatusChange(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button loading={actions.status.isPending} onClick={() => statusChange && actions.status.mutate({ status: statusChange, reason: reason.trim() || null }, { onSuccess: () => { setStatusChange(null); setReason('') } })}>
              {t('common:actions.confirm')}
            </Button>
          </>
        }
      >
        <FormField label={t('common:fields.reason')}>
          <Textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} />
        </FormField>
      </Dialog>
    </div>
  )
}

export default AssetDetailsPage
