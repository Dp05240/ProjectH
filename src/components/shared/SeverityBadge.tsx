import type { JSX } from 'react'
import type { Severity } from '../../lib/types'

export interface SeverityBadgeProps {
  severity: Severity
  className?: string
}

const severityClasses: Record<Severity, string> = {
  Low: 'bg-gray-100 text-gray-600 border border-gray-200',
  Medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  Urgent: 'bg-red-50 text-red-700 border border-red-200',
}

export function SeverityBadge({ severity, className = '' }: SeverityBadgeProps): JSX.Element {
  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${severityClasses[severity]} ${className}`}
    >
      {severity}
    </span>
  )
}
