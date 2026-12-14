import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

export const BrandMark = ({ compact = false }: { compact?: boolean }) => {
  const { t } = useTranslation()
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label={t('app.name')}>
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-card)]">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
          <path d="M5 7h14M5 12h9M5 17h5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="17.5" cy="16.5" r="2.5" fill="var(--accent)" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-[0.95rem] font-bold text-foreground">{t('app.shortName')}</span>
          <span className="text-[0.7rem] text-subtle">{t('app.tagline')}</span>
        </span>
      )}
    </Link>
  )
}
