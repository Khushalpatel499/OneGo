import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props { children: ReactNode; resetKey?: string }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info)
  }

  // Reset when route changes (resetKey = pathname)
  componentDidUpdate(prevProps: Props) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
          <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-sm text-muted-foreground">{this.state.error.message}</p>
          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={() => this.setState({ error: null })}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Try again
            </Button>
            <Button asChild><Link to="/">Go home</Link></Button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
