import type { JSX } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Button } from './Button'
import type { ButtonProps } from './Button'

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ButtonProps & { label: string }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps): JSX.Element {
  const { label, ...buttonProps } = action ?? { label: '' }
  return (
    <div className="flex flex-col items-center justify-center text-center py-16">
      <Icon size={40} className="text-[#9AA5B4] mb-4" />
      <p className="text-base font-medium text-[#0F1117] mb-2">{title}</p>
      {description && <p className="text-sm text-[#9AA5B4] mb-6 max-w-md">{description}</p>}
      {action && <Button {...buttonProps}>{label}</Button>}
    </div>
  )
}
