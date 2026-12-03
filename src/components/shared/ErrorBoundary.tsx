import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onReset?: () => void
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Activity render error', error, info)
  }

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="space-y-3 rounded-[10px] border border-border bg-surface p-4">
          <p className="text-sm font-semibold text-ink-950">This didn’t load.</p>
          <p className="text-sm text-ink-500">{this.state.error.message}</p>
          <Button
            variant="outline"
            onClick={() => {
              this.setState({ error: null })
              this.props.onReset?.()
            }}
          >
            Try again
          </Button>
        </div>
      )
    }
    return this.props.children
  }
}
