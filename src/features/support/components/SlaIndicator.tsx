import { AlarmClock, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/components/Badge'
import { formatRelative } from '@/shared/utils/format'
import type { TicketListItem } from '@/features/support/types'

export const SlaIndicator = ({ ticket }: { ticket: Pick<TicketListItem, 'isSlaBreached' | 'resolvedAt' | 'resolutionDueAt' | 'status'> }) => {
  const { t } = useTranslation('support')
  if (ticket.isSlaBreached) return <Badge tone="danger" icon={<ShieldAlert className="size-3" />}>{t('sla.breached')}</Badge>
  if (ticket.resolvedAt || ticket.status === 'Closed') return <Badge tone="success" icon={<CheckCircle2 className="size-3" />}>{t('sla.met')}</Badge>
  const remaining = Date.parse(ticket.resolutionDueAt) - Date.now()
  const tone = remaining < 0 ? 'danger' : remaining < 4 * 3600 * 1000 ? 'warning' : 'neutral'
  return (
    <Badge tone={tone} icon={<AlarmClock className="size-3" />}>
      {t('sla.due', { time: formatRelative(ticket.resolutionDueAt) })}
    </Badge>
  )
}
