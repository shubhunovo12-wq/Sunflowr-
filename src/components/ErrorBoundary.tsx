import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F3FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E6E1F0] p-8 rounded-xl">
            <h1 className="text-2xl font-bold text-[#30245D] mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#5C5470] leading-relaxed mb-6">
              Please refresh the page to continue exploring SUNFLOWR.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
