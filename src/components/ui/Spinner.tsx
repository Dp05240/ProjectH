import type { JSX } from 'react'

type SpinnerSize = 'sm' | 'md' | 'lg'

interface SpinnerProps {
  size?: SpinnerSize
  className?: string
}

const sizeMap: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-[3px]',
}

export function Spinner({ size = 'md', className = '' }: SpinnerProps): JSX.Element {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block ${sizeMap[size]} rounded-full border-current border-t-transparent animate-spin ${className}`}
    />
  )
}
