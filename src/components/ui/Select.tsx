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
    <div className="grid min-w-0 content-start gap-1.5">
      <label htmlFor={selectId} className="field-label">
        {label}
        {props.required && (
          <span aria-hidden="true" className="text-danger">
            {' '}
            *
          </span>
        )}
      </label>
      <select
        {...props}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [helperText ? helperId : null, error ? errorId : null].filter(Boolean).join(' ') ||
          undefined
        }
        className={`field ${className}`}
      >
        {children}
      </select>
      {helperText && (
        <p id={helperId} className="text-sm text-muted">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
