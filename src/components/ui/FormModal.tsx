import { useEffect, useRef } from 'react'
import type { JSX, ReactNode, FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from './Button'

export interface FormModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  submitLabel?: string
  loading?: boolean
}

export function FormModal({ 
  open, 
  onClose, 
  title, 
  children, 
  onSubmit,
  submitLabel = 'Save',
  loading = false
}: FormModalProps): JSX.Element | null {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    // Focus first focusable element inside the dialog
    const root = dialogRef.current
    if (!root) return
    const focusables = root.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    const first = focusables[0]
    first?.focus()
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          <motion.div
            ref={dialogRef}
            className="bg-white rounded-xl shadow-xl w-full max-w-[560px] max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#E4E7EC]">
              <h2 id="modal-title" className="text-lg font-semibold text-[#0F1117]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="text-[#4A5568] hover:text-[#0F1117] hover:bg-[#F5F7FA] rounded-lg p-1 -m-1"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <form onSubmit={onSubmit} className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto p-6">
                <div className="text-sm text-[#0F1117]">{children}</div>
              </div>

              {/* Sticky Footer */}
              <div className="flex justify-end gap-3 p-6 border-t border-[#E4E7EC] bg-white">
                <Button type="button" variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" loading={loading}>
                  {submitLabel}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}