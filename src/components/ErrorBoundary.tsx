import React from 'react';
import { Button } from './Button.tsx';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF5EB] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-md border border-[#E8DCC4] bg-white p-8 text-center shadow-warm">
            <h1 className="font-serif text-2xl font-semibold text-[#301102]">
              Something spilled in the pantry
            </h1>
            <p className="mt-2 text-sm text-[#51443E]">
              {this.state.errorMessage || 'We ran into an unexpected display issue.'}
            </p>
            <Button className="mt-6" onClick={() => window.location.assign('/')}>
              Return to Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
