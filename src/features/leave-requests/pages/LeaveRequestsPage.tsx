import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Plane, Plus, XCircle } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/Button'
import { Card, CardBody } from '@/shared/components/Card'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { AvatarWithName } from '@/shared/components/Avatar'
import { DataTable, type Column } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/Feedback'
import { FilterBar } from '@/shared/components/FilterPanel'
import { Input, Select } from '@/shared/components/Inputs'
import { Tabs, useTabParam } from '@/shared/components/Tabs'
import { EmployeeSelect } from '@/shared/components/EntitySelects'
import { useListState } from '@/shared/hooks/useListState'
import { useLeaveRequestList } from '@/features/leave-requests/hooks/useLeaveRequests'
import { LeaveBalancesCard, LeaveRequestDialog } from '@/features/leave-requests/components/LeaveComponents'
import { LeaveDecisionDialog } from '@/features/leave-requests/components/LeaveDecisionDialog'
import { usePermissions, useCurrentUser } from '@/features/authentication/hooks/usePermissions'
import { Permissions } from '@/shared/constants/permissions'
import { leaveStatuses, leaveTypes, type LeaveStatus, type LeaveType } from '@/shared/constants/enums'
import type { LeaveRequest } from '@/features/leave-requests/types'
import { formatDate, formatNumber } from '@/shared/utils/format'

type Scope = 'mine' | 'approvals' | 'all' | 'balances'

const LeaveRequestsPage = () => {
  const { t } = useTranslation('leave')
  const { t: te } = useTranslation('enums')
  const navigate = useNavigate()
  const { can } = usePermissions()
  const user = useCurrentUser()
  const canApprove = can(Permissions.LeaveRequests.Approve)
  const canViewAll = can(Permissions.LeaveRequests.View)
  const canManageBalances = can(Permissions.LeaveRequests.ManageBalances)
  const tabs = [
    { key: 'mine', label: t('tabs.mine'), hidden: !user?.employeeId },
    { key: 'approvals', label: t('tabs.approvals'), hidden: !canApprove },
    { key: 'all', label: canViewAll ? t('tabs.all') : t('tabs.team') },
    { key: 'balances', label: t('tabs.balances') },
  ]
  const [scope, setScope] = useTabParam(tabs, user?.employeeId ? 'mine' : 'all', 'view')
  const list = useListState<{ employeeId: string; status: string; type: string; from: string; to: string; view: string }>({ sortBy: 'startDate', sortDirection: 'Desc' })
  const { filters } = list.state
  const [creating, setCreating] = useState(false)
  const [decision, setDecision] = useState<{ request: LeaveRequest; approve: boolean } | null>(null)
  const [balanceEmployee, setBalanceEmployee] = useState<string | null>(null)
  const current = scope as Scope
  const { data, isLoading, isFetching, error, refetch } = useLeaveRequestList(
    {
      ...list.query,
      employeeId: current === 'mine' ? (user?.employeeId ?? undefined) : filters.employeeId || undefined,
      pendingMyApproval: current === 'approvals' || undefined,
      status: (current === 'approvals' ? undefined : filters.status || undefined) as LeaveStatus | undefined,
      type: (filters.type || undefined) as LeaveType | undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
    },
    current !== 'balances',
  )
  const columns: Column<LeaveRequest>[] = [
    ...(current !== 'mine' ? [{ key: 'employee', header: t('fields.employee'), sortKey: 'employee', cell: (row: LeaveRequest) => <AvatarWithName name={row.employeeName} size="xs" /> }] : []),
    { key: 'type', header: t('fields.type'), cell: (row) => <span className="font-medium">{te(`LeaveType.${row.type}`)}</span> },
    { key: 'period', header: t('fields.period'), sortKey: 'startDate', cell: (row) => <span className="whitespace-nowrap">{formatDate(row.startDate)} – {formatDate(row.endDate)}</span> },
    { key: 'days', header: t('fields.days'), cell: (row) => <span className="num">{formatNumber(row.workingDays)}</span> },
    { key: 'status', header: t('fields.status'), sortKey: 'status', cell: (row) => <StatusBadge type="LeaveStatus" value={row.status} /> },
    { key: 'created', header: t('fields.submittedAt'), sortKey: 'createdAt', cell: (row) => formatDate(row.createdAt), hideBelow: 'lg' },
    ...(current === 'approvals'
      ? [
          {
            key: 'actions',
            header: '',
            align: 'end' as const,
            cell: (row: LeaveRequest) =>
              row.status === 'Pending' && row.employeeId !== user?.employeeId ? (
                <span className="inline-flex gap-1" onClick={(event) => event.stopPropagation()}>
                  <Button size="sm" variant="soft" icon={<CheckCircle2 className="size-4" />} onClick={() => setDecision({ request: row, approve: true })}>
                    {t('common:actions.approve')}
                  </Button>
                  <Button size="sm" variant="ghost" icon={<XCircle className="size-4" />} onClick={() => setDecision({ request: row, approve: false })} className="text-danger hover:bg-danger-soft">
                    {t('common:actions.reject')}
                  </Button>
                </span>
              ) : null,
          },
        ]
      : []),
  ]
  return (
    <div>
      <PageHeader title={t('title')} description={t('subtitle')} actions={user?.employeeId && <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>{t('new')}</Button>} />
      <Tabs items={tabs} value={scope} onChange={setScope} className="mb-5" />
      {current === 'balances' ? (
        <div className="space-y-6">
          {user?.employeeId && <LeaveBalancesCard employeeId={user.employeeId} canManage={false} title={t('balances.mine')} />}
          {canManageBalances && (
            <>
              <Card>
                <CardBody className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">{t('balances.manageFor')}</span>
                  <div className="w-72">
                    <EmployeeSelect value={balanceEmployee} onChange={setBalanceEmployee} />
                  </div>
                </CardBody>
              </Card>
              {balanceEmployee && <LeaveBalancesCard key={balanceEmployee} employeeId={balanceEmployee} canManage title={t('balances.employee')} />}
            </>
          )}
        </div>
      ) : (
        <Card>
          <FilterBar
            activeCount={[filters.employeeId, filters.status, filters.type, filters.from, filters.to].filter(Boolean).length}
            onReset={() => list.setFilters({ employeeId: undefined, status: undefined, type: undefined, from: undefined, to: undefined })}
            filters={
              <>
                {current === 'all' && <EmployeeSelect value={filters.employeeId || null} onChange={(value) => list.setFilter('employeeId', value ?? undefined)} placeholder={t('filters.anyEmployee')} />}
                {current !== 'approvals' && <Select aria-label={t('fields.status')} value={filters.status ?? ''} onChange={(event) => list.setFilter('status', event.target.value)} placeholder={t('common:states.all')} options={leaveStatuses.map((value) => ({ value, label: te(`LeaveStatus.${value}`) }))} />}
                <Select aria-label={t('fields.type')} value={filters.type ?? ''} onChange={(event) => list.setFilter('type', event.target.value)} placeholder={t('filters.anyType')} options={leaveTypes.map((value) => ({ value, label: te(`LeaveType.${value}`) }))} />
                <Input type="date" value={filters.from ?? ''} onChange={(event) => list.setFilter('from', event.target.value)} aria-label={t('common:filters.from')} />
                <Input type="date" value={filters.to ?? ''} onChange={(event) => list.setFilter('to', event.target.value)} aria-label={t('common:filters.to')} />
              </>
            }
          />
          <DataTable
            columns={columns}
            rows={data?.items}
            rowKey={(row) => row.id}
            loading={isLoading || isFetching}
            error={error}
            onRetry={() => void refetch()}
            sortBy={list.state.sortBy}
            sortDirection={list.state.sortDirection}
            onSort={list.setSort}
            onRowClick={(row) => navigate(`/leave-requests/${row.id}`)}
            page={data}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            empty={<EmptyState compact icon={<Plane className="size-5" />} title={current === 'approvals' ? t('emptyApprovals') : t('empty')} />}
            mobileCard={(row) => (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{te(`LeaveType.${row.type}`)}{current !== 'mine' ? ` · ${row.employeeName}` : ''}</p>
                  <p className="text-2xs text-muted">{formatDate(row.startDate)} – {formatDate(row.endDate)} · {t('daysCount', { count: row.workingDays })}</p>
                </div>
                <StatusBadge type="LeaveStatus" value={row.status} />
              </div>
            )}
          />
        </Card>
      )}
      <LeaveRequestDialog open={creating} onClose={() => setCreating(false)} />
      <LeaveDecisionDialog request={decision?.request ?? null} approve={decision?.approve ?? true} onClose={() => setDecision(null)} />
    </div>
  )
}

export default LeaveRequestsPage
