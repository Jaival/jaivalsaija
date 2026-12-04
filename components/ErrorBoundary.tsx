'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import Chevron from '@/components/chevron';
import { SectionLabel } from '@/components/pipeline';
import { buttonPrimary, mutedLink } from '@/utils/buttons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Built like app/not-found.tsx: a shell error line, one button, and a
      // quiet way home.
      return (
        <section className='min-h-svh pt-10 md:pt-16 pb-20'>
          <div className='max-w-4xl mx-auto px-4 md:px-8'>
            <SectionLabel as='h1'>This page broke</SectionLabel>
            <p className='font-mono text-sm text-muted-foreground break-words'>
              exit 1: {this.state.error?.name ?? 'Error'}
            </p>
            <p className='mt-4 text-foreground leading-relaxed'>
              Refreshing usually fixes it. If it doesn&apos;t, the homepage
              should still work.
            </p>
            <div className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3'>
              <button
                type='button'
                onClick={() => window.location.reload()}
                className={buttonPrimary}
              >
                Refresh page
              </button>
              {/* A plain <a>, not Link: a full page load discards the crashed
                  React tree. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href='/' className={mutedLink}>
                home <Chevron dir='right' />
              </a>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
