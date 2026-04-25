import type { JSX, ReactNode } from 'react'
import { motion } from 'framer-motion'

export interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  staggerIndex?: number
}

export function Card({ children, className = '', onClick, staggerIndex = 0 }: CardProps): JSX.Element {
  const base = 'bg-white border border-[#E4E7EC] rounded-xl p-5 shadow-sm'
  const interactive = onClick
    ? 'cursor-pointer hover:border-[#C9CED6] hover:shadow-md transition-all duration-150 text-left w-full'
    : ''
  const delay = Math.min(staggerIndex * 0.04, 0.24)
  const animationProps = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.15, delay, ease: 'easeOut' as const },
  }

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        className={`${base} ${interactive} ${className}`}
        {...animationProps}
      >
        {children}
      </motion.button>
    )
  }

  return (
    <motion.div className={`${base} ${className}`} {...animationProps}>
      {children}
    </motion.div>
  )
}
