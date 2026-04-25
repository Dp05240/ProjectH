import type { ButtonHTMLAttributes, JSX, ReactNode } from 'react'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  children?: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:bg-[#93C5FD]',
  secondary: 'bg-white border border-[#E4E7EC] text-[#0F1117] hover:bg-[#F5F7FA] disabled:opacity-60',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] disabled:bg-[#FCA5A5]',
  ghost: 'text-[#4A5568] hover:text-[#0F1117] hover:bg-[#F5F7FA] disabled:opacity-60',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[32px] sm:min-h-[36px]',
  md: 'px-4 py-2 text-sm min-h-[36px] sm:min-h-[44px]',
  lg: 'px-5 py-2.5 text-base min-h-[44px] sm:min-h-[48px]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps): JSX.Element {
  const isDisabled = disabled || loading
  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#2563EB] disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}
