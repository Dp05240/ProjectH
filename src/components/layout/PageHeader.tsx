import type { JSX, ReactNode } from 'react'

export interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps): JSX.Element {
  return (
    <header className="flex items-end justify-between gap-4 border-b border-[#E4E7EC] pb-4 mb-6">
      <div>
        <h1 className="text-xl font-semibold text-[#0F1117]">{title}</h1>
        {subtitle && <p className="text-sm text-[#4A5568] mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  )
}
