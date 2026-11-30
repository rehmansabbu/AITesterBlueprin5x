import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('CareerFlow crashed:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center p-6">
          <div className="card max-w-md p-8 text-center">
            <AlertTriangle className="mx-auto mb-3 text-amber-500" size={32} />
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Your data is still stored locally. Reload the page to try again.
            </p>
            <button type="button" className="btn-primary mt-5" onClick={() => window.location.reload()}>
              Reload CareerFlow
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
