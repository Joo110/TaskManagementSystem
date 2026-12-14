import { useId, type ReactElement, type ReactNode, cloneElement, isValidElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'

export interface FormFieldProps {
  label: ReactNode
  error?: string
  hint?: ReactNode
  required?: boolean
  className?: string
  children: ReactElement<{ id?: string; invalid?: boolean; 'aria-describedby'?: string }>
}

export const FormField = ({ label, error, hint, required, className, children }: FormFieldProps) => {
  const { t } = useTranslation()
  const generatedId = useId()
  const id = children.props.id ?? generatedId
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {required && (
          <span className="ms-1 text-danger" aria-hidden>
            *
          </span>
        )}
        {required && <span className="sr-only">{t('forms.required')}</span>}
      </label>
      {isValidElement(children) ? cloneElement(children, { id, invalid: Boolean(error), 'aria-describedby': describedBy }) : children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-2xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-2xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const FormSection = ({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) => (
  <section className="grid gap-5 border-b border-border py-6 first:pt-0 last:border-b-0 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
    </div>
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
  </section>
)
