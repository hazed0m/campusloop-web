import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--text-primary)]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[var(--outline)] bg-[var(--surface)] p-6 text-center shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold">Something went wrong</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {this.state.error.message || 'An unexpected UI error occurred.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reload App
            </button>
            <button
              onClick={() => {
                localStorage.setItem('campusloop_mode_v1', 'demo');
                localStorage.removeItem('campusloop_token_v1');
                window.location.reload();
              }}
              className="rounded-xl border border-[var(--outline)] bg-[var(--bg)] px-4 py-2 text-xs font-bold cursor-pointer"
            >
              Reset Session &amp; Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }
}
