import { forwardRef, useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Input, type InputProps } from '@/shared/components/Inputs'

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type'>>((props, ref) => {
  const { t } = useTranslation('auth')
  const [visible, setVisible] = useState(false)
  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      dir="ltr"
      startIcon={<Lock className="size-4" />}
      endAdornment={
        <button type="button" onClick={() => setVisible((value) => !value)} className="rounded p-1.5 text-subtle hover:text-foreground" aria-label={visible ? t('hidePassword') : t('showPassword')}>
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
      {...props}
    />
  )
})
PasswordInput.displayName = 'PasswordInput'

export const PasswordRequirements = ({ value }: { value: string }) => {
  const { t } = useTranslation('auth')
  const checks = [
    { ok: value.length >= 12, label: t('passwordRules.length') },
    { ok: /[A-Z]/.test(value), label: t('passwordRules.upper') },
    { ok: /[a-z]/.test(value), label: t('passwordRules.lower') },
    { ok: /[0-9]/.test(value), label: t('passwordRules.digit') },
    { ok: /[^a-zA-Z0-9]/.test(value), label: t('passwordRules.symbol') },
  ]
  return (
    <ul className="grid gap-1 text-2xs sm:grid-cols-2">
      {checks.map((check) => (
        <li key={check.label} className={check.ok ? 'text-success' : 'text-subtle'}>
          {check.ok ? '✓' : '•'} {check.label}
        </li>
      ))}
    </ul>
  )
}
