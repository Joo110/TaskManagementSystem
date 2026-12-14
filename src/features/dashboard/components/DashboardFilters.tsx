import { useTranslation } from 'react-i18next'
import { CalendarRange } from 'lucide-react'
import { Card } from '@/shared/components/Card'
import { FilterBar } from '@/shared/components/FilterPanel'
import { Input, Select } from '@/shared/components/Inputs'
import { DepartmentSelect, EmployeeSelect, ProjectSelect, TeamSelect } from '@/shared/components/EntitySelects'
import { addDays, todayDateOnly, toDateOnly } from '@/shared/utils/format'
import type { DashboardFilter } from '@/features/dashboard/types'

export type FilterValues = {
  range: string
  from: string
  to: string
  departmentId: string
  teamId: string
  projectId: string
  employeeId: string
}

export const toDashboardFilter = (values: Partial<FilterValues>): DashboardFilter => {
  const range = values.range || '30'
  const custom = range === 'custom'
  return {
    from: custom ? values.from || undefined : toDateOnly(addDays(new Date(), -Number(range) + 1)),
    to: custom ? values.to || undefined : todayDateOnly(),
    departmentId: values.departmentId || undefined,
    teamId: values.teamId || undefined,
    projectId: values.projectId || undefined,
    employeeId: values.employeeId || undefined,
  }
}

export const DashboardFilters = ({ values, onChange, onReset, activeCount, showEmployee = true }: { values: Partial<FilterValues>; onChange: (changes: Partial<FilterValues>) => void; onReset: () => void; activeCount: number; showEmployee?: boolean }) => {
  const { t } = useTranslation('dashboard')
  const range = values.range || '30'
  return (
    <Card className="mb-6">
      <FilterBar
        search={
          <div className="flex items-center gap-2 text-sm font-medium text-muted">
            <CalendarRange className="size-4" />
            <div className="w-40">
              <Select
                aria-label={t('filters.period')}
                value={range}
                onChange={(event) => onChange({ range: event.target.value })}
                options={[
                  { value: '7', label: t('filters.last7') },
                  { value: '30', label: t('filters.last30') },
                  { value: '90', label: t('filters.last90') },
                  { value: '365', label: t('filters.last365') },
                  { value: 'custom', label: t('filters.custom') },
                ]}
              />
            </div>
            {range === 'custom' && (
              <>
                <Input type="date" value={values.from ?? ''} max={values.to || undefined} onChange={(event) => onChange({ from: event.target.value })} aria-label={t('common:filters.from')} className="w-40" />
                <Input type="date" value={values.to ?? ''} min={values.from || undefined} onChange={(event) => onChange({ to: event.target.value })} aria-label={t('common:filters.to')} className="w-40" />
              </>
            )}
          </div>
        }
        activeCount={activeCount}
        onReset={onReset}
        filters={
          <>
            <DepartmentSelect value={values.departmentId || null} onChange={(value) => onChange({ departmentId: value ?? '', teamId: '' })} placeholder={t('filters.anyDepartment')} />
            <TeamSelect departmentId={values.departmentId || null} value={values.teamId || null} onChange={(value) => onChange({ teamId: value ?? '' })} placeholder={t('filters.anyTeam')} />
            <ProjectSelect value={values.projectId || null} onChange={(value) => onChange({ projectId: value ?? '' })} placeholder={t('filters.anyProject')} />
            {showEmployee && <EmployeeSelect value={values.employeeId || null} onChange={(value) => onChange({ employeeId: value ?? '' })} placeholder={t('filters.anyEmployee')} />}
          </>
        }
      />
    </Card>
  )
}
