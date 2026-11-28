import { Component, type ReactNode } from 'react'
import { Empty } from '../components/ui'

export default class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section className="wrap page-recovery" role="alert">
        <Empty title="Signal interrupted" detail="This page couldn’t load. Refresh to try again.">
          <button className="button hot" type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </Empty>
      </section>
    )
  }
}
