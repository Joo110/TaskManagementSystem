import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

const controlBase =
  'w-full rounded-[var(--radius-control)] border bg-surface text-foreground placeholder:text-subtle transition-[border-color,box-shadow] duration-150 ' +
  'focus:outline-none focus:border-primary focus:ring-3 focus:ring-ring disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted'

const stateClass = (invalid?: boolean) => (invalid ? 'border-danger focus:border-danger focus:ring-danger/25' : 'border-border-strong')

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
  startIcon?: ReactNode
  endAdornment?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, invalid, startIcon, endAdornment, ...props }, ref) => (
  <div className="relative" dir={props.dir}>
    {startIcon && <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-subtle">{startIcon}</span>}
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, stateClass(invalid), 'h-10 px-3 text-sm', startIcon ? 'ps-10' : '', endAdornment ? 'pe-10' : '', className)}
      {...props}
    />
    {endAdornment && <span className="absolute inset-y-0 end-2 flex items-center">{endAdornment}</span>}
  </div>
))
Input.displayName = 'Input'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, invalid, rows = 4, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    aria-invalid={invalid || undefined}
    className={cn(controlBase, stateClass(invalid), 'px-3 py-2 text-sm leading-relaxed', className)}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
  options: SelectOption[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ className, invalid, options, placeholder, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, stateClass(invalid), 'h-10 appearance-none ps-3 pe-9 text-sm', className)}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
  </div>
))
Select.displayName = 'Select'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode
  description?: ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ label, description, className, id, ...props }, ref) => (
  <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-2.5 text-sm', props.disabled && 'cursor-not-allowed opacity-60', className)}>
    <input
      ref={ref}
      id={id}
      type="checkbox"
      className="mt-0.5 size-4.5 shrink-0 cursor-pointer rounded border-border-strong accent-[var(--primary)]"
      {...props}
    />
    {(label || description) && (
      <span className="flex flex-col">
        {label && <span className="font-medium text-foreground">{label}</span>}
        {description && <span className="text-2xs text-muted">{description}</span>}
      </span>
    )}
  </label>
))
Checkbox.displayName = 'Checkbox'

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(({ label, className, ...props }, ref) => (
  <label className={cn('flex cursor-pointer items-center gap-2 text-sm', className)}>
    <input ref={ref} type="radio" className="size-4 accent-[var(--primary)]" {...props} />
    <span>{label}</span>
  </label>
))
Radio.displayName = 'Radio'

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  disabled?: boolean
  id?: string
}

export const Switch = ({ checked, onChange, label, description, disabled, id }: SwitchProps) => (
  <label htmlFor={id} className={cn('flex cursor-pointer items-center justify-between gap-4', disabled && 'cursor-not-allowed opacity-60')}>
    {(label || description) && (
      <span className="flex flex-col">
        {label && <span className="text-sm font-medium">{label}</span>}
        {description && <span className="text-2xs text-muted">{description}</span>}
      </span>
    )}
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors', checked ? 'bg-primary' : 'bg-border-strong')}
    >
      <span
        className={cn(
          'inline-block size-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5.5 rtl:-translate-x-5.5' : 'translate-x-0.5 rtl:-translate-x-0.5',
        )}
      />
    </button>
  </label>
)
