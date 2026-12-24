import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  helperText?: string
}

export default function Input({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const errorId = `${inputId}-error`

  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-stone-800">
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        {...props}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [helperText ? helperId : null, error ? errorId : null].filter(Boolean).join(' ') ||
          undefined
        }
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-stone-900 placeholder:text-stone-400 disabled:bg-stone-100 ${error ? 'border-red-600' : 'border-stone-300'} ${className}`}
      />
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
