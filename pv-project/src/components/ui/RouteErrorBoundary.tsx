import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

type RouteErrorBoundaryProps = { children: ReactNode }
type RouteErrorBoundaryState = { hasError: boolean }

export default class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  state: RouteErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Workspace screen failed to render.', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="route-error-state" role="alert">
          <span><AlertTriangle size={20} /></span>
          <h1>This workspace screen could not be opened</h1>
          <p>Reload the workspace to try again.</p>
          <button className="button button--primary" type="button" onClick={() => window.location.reload()}><RefreshCw size={14} /> Reload workspace</button>
        </main>
      )
    }
    return this.props.children
  }
}
