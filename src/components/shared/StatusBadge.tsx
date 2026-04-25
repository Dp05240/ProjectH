import type { JSX } from 'react'
import { Badge } from '../ui/Badge'
import type { BadgeVariant } from '../ui/Badge'
import type { PLOStatus, WorkOrderStatus } from '../../lib/types'

export type StatusValue = PLOStatus | WorkOrderStatus | 'Active' | 'Inactive'

const statusToVariant: Record<StatusValue, BadgeVariant> = {
  'Scheduled': 'scheduled',
  'In Progress': 'in_progress',
  'Under Review': 'under_review',
  'Closed': 'closed',
  'Open': 'open',
  'Active': 'active',
  'Inactive': 'inactive',
}

export interface StatusBadgeProps {
  status: StatusValue
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps): JSX.Element {
  return (
    <Badge variant={statusToVariant[status]} className={className}>
      {status}
    </Badge>
  )
}
