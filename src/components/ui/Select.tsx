import { useId } from 'react'
import type { SelectHTMLAttributes, ReactNode } from 'react'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  helperText?: string
  children: ReactNode
}

export default function Select({
  label,
  error,
  helperText,
  id,
  className = '',
  children,
  ...props
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const helperId = `${selectId}-helper`
  const errorId = `${selectId}-error`

  return (
    <div className="grid gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-stone-800">
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <select
        {...props}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [helperText ? helperId : null, error ? errorId : null].filter(Boolean).join(' ') ||
          undefined
        }
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-stone-900 disabled:bg-stone-100 ${error ? 'border-red-600' : 'border-stone-300'} ${className}`}
      >
        {children}
      </select>
      {helperText && (
        <p id={helperId} className="text-sm text-stone-600">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
