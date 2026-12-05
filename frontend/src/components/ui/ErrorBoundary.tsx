import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallbackTitle?: string
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Pitwall ErrorBoundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="surface-pitwall"
          style={{
            padding: 24,
            margin: 16,
            borderColor: 'var(--f1-red)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="font-mono-data" style={{ fontSize: 11, color: 'var(--f1-red)', fontWeight: 700 }}>
            {this.props.fallbackTitle ?? 'PITWALL RENDER RECOVERY'}
          </div>
          <p style={{ margin: '8px 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
            {this.state.message}
          </p>
          <button
            className="btn-primary"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            RELOAD VIEW
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
