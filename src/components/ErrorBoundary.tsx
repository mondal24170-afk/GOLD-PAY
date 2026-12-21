import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
  componentStack: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
    errorStack: '',
    componentStack: '',
  };

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: `${error?.name || 'Error'}: ${error?.message || 'Unexpected runtime error'}`,
      errorStack: error?.stack || '',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    this.setState({
      errorMessage: `${error?.name || 'Error'}: ${error?.message || 'Unexpected runtime error'}`,
      errorStack: error?.stack || '',
      componentStack: info?.componentStack || '',
    });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      window.localStorage.clear();
    } catch {
      // Ignore storage restrictions
    }
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D14] p-5 text-slate-100">
        <div className="w-full max-w-xl rounded-3xl border border-[#EF4444]/45 bg-[#111522] p-6 shadow-2xl">
          <h1 className="text-xl font-extrabold text-[#FCA5A5]">
            Runtime Error Caught
          </h1>
          <p className="mt-1.5 text-xs text-slate-300">
            The app encountered an unexpected error instead of showing a blank screen.
          </p>

          <div className="mt-4 rounded-2xl border border-[#EF4444]/30 bg-[#0B0D14] p-4">
            <p className="font-mono text-xs font-bold break-words text-[#FCA5A5]">
              {this.state.errorMessage}
            </p>
            {(this.state.errorStack || this.state.componentStack) && (
              <pre className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-300">
                {this.state.errorStack}
                {this.state.componentStack ? `\nComponent Stack:${this.state.componentStack}` : ''}
              </pre>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[44px] flex-1 rounded-2xl bg-[#F5B942] px-4 text-sm font-bold text-[#0B0D14]"
            >
              Reload App
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="min-h-[44px] flex-1 rounded-2xl border border-[#EF4444]/50 bg-[#EF4444]/15 px-4 text-sm font-bold text-[#FCA5A5]"
            >
              Clear Storage &amp; Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
