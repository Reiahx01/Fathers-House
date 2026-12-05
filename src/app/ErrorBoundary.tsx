/**
 * Last line of defence: if anything throws while rendering (including invalid content),
 * show a calm message instead of a blank page. The fallback text is the only copy in code,
 * because when this shows, content itself may be what failed to load.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  failed: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    const details = (error as { details?: unknown }).details;
    console.error(error, details ?? '', info.componentStack);
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" tabIndex={-1}>
        <div className="card error" role="alert">
          <h2>This page could not load.</h2>
          <p>Please refresh. If it keeps happening, the site may be mid-update.</p>
        </div>
      </main>
    );
  }
}
