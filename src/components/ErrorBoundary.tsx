import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed?.error) {
          friendly = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'record'})`;
        }
      } catch {
        // Use plain error string
      }

      return (
        <div className="min-h-screen bg-[#F8F7F0] text-[#101E32] dark:bg-[#101E32] dark:text-[#F8F7F0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-white dark:bg-[#182940] rounded-2xl p-8 space-y-4">
            <h1 className="font-display text-2xl font-bold">Something interrupted your session</h1>
            <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition"
            >
              Reload LINGORA
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
