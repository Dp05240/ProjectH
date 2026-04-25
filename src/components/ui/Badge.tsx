import type { JSX, ReactNode } from 'react'

export type BadgeVariant =
  | 'default'
  | 'scheduled'
  | 'in_progress'
  | 'under_review'
  | 'closed'
  | 'open'
  | 'urgent'
  | 'active'
  | 'inactive'

export interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-600 border border-gray-200',
  scheduled: 'bg-blue-50 text-blue-700 border border-blue-200',
  in_progress: 'bg-amber-50 text-amber-700 border border-amber-200',
  under_review: 'bg-purple-50 text-purple-700 border border-purple-200',
  closed: 'bg-green-50 text-green-700 border border-green-200',
  open: 'bg-gray-100 text-gray-600 border border-gray-200',
  urgent: 'bg-red-50 text-red-700 border border-red-200',
  active: 'bg-green-50 text-green-700 border border-green-200',
  inactive: 'bg-gray-100 text-gray-500 border border-gray-200',
}

export function Badge({ variant = 'default', children, className = '' }: BadgeProps): JSX.Element {
  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
