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
      message: error?.message || 'Neočekávaná chyba aplikace.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-full items-center justify-center bg-[#0b112b] p-6 text-white">
          <div className="w-full max-w-sm rounded-3xl border border-white/20 bg-[#18245c] p-6 text-center shadow-2xl">
            <h1 className="font-display text-2xl font-bold text-amber-300">
              Něco se pokazilo
            </h1>
            <p className="mt-2 text-sm text-white/80">
              Omlouváme se, hra narazila na chybu při komunikaci. Tvůj místní postup je v bezpečí.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-amber-400 font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-95"
            >
              Znovu načíst hru
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
