import { Component, type ErrorInfo, type ReactNode } from 'react'
import i18n from '@/app/config/i18n'

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-bold">{i18n.t('errors:unexpected.title')}</h1>
        <p className="max-w-md text-muted">{i18n.t('errors:unexpected.description')}</p>
        <button type="button" onClick={() => window.location.reload()} className="rounded-[var(--radius-control)] bg-primary px-4 py-2 font-medium text-primary-foreground">
          {i18n.t('errors:reload')}
        </button>
      </div>
    )
  }
}
