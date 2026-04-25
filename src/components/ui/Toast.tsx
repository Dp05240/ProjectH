import { useCallback, useEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { ToastContext } from './useToast'
import type { ToastContextValue, ToastType } from './useToast'

interface ToastState {
  message: string
  type: ToastType
}

const typeStyles: Record<ToastType, { bg: string; text: string; border: string; Icon: typeof CheckCircle2 }> = {
  success: {
    bg: 'bg-[#ECFDF5]',
    text: 'text-[#059669]',
    border: 'border-green-200',
    Icon: CheckCircle2,
  },
  error: {
    bg: 'bg-[#FEF2F2]',
    text: 'text-[#DC2626]',
    border: 'border-red-200',
    Icon: AlertCircle,
  },
  info: {
    bg: 'bg-[#EFF6FF]',
    text: 'text-[#2563EB]',
    border: 'border-blue-200',
    Icon: Info,
  },
}

export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [current, setCurrent] = useState<ToastState | null>(null)
  const timerRef = useRef<number | null>(null)

  const dismiss = useCallback((): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setCurrent(null)
  }, [])

  const toast = useCallback((message: string, type: ToastType = 'info'): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    setCurrent({ message, type })
    timerRef.current = window.setTimeout(() => {
      setCurrent(null)
      timerRef.current = null
    }, 3000)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const value: ToastContextValue = { toast }

  const Icon = current ? typeStyles[current.type].Icon : null

  return (
    <ToastContext.Provider value={value}>
      {children}
      {current && Icon && (
        <div className="fixed top-4 right-4 z-[100]">
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border shadow-md text-sm ${typeStyles[current.type].bg} ${typeStyles[current.type].text} ${typeStyles[current.type].border}`}
          >
            <Icon size={16} />
            <span>{current.message}</span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss"
              className="ml-2 opacity-70 hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}
