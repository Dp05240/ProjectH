import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  required?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, required, className = '', id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name ?? `input-${Math.random().toString(36).slice(2, 9)}`
  const base =
    'w-full border rounded-lg px-3 py-2 text-sm bg-white placeholder:text-[#9AA5B4] focus:outline-none focus:ring-2 focus:border-transparent min-h-[36px] sm:min-h-[44px]'
  const state = error
    ? 'border-[#DC2626] focus:ring-[#DC2626]'
    : 'border-[#E4E7EC] focus:ring-[#2563EB]'

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[#4A5568]">
          {label}
          {required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        required={required}
        className={`${base} ${state} ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-[#DC2626]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#9AA5B4]">{hint}</p>
      ) : null}
    </div>
  )
})
