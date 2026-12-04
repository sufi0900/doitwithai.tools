"use client";

import React from "react";

interface BlockErrorBoundaryProps {
  blockType: string;
  blockId?: string;
  isEditor?: boolean;
  children: React.ReactNode;
}

interface BlockErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class BlockErrorBoundary extends React.Component<
  BlockErrorBoundaryProps,
  BlockErrorBoundaryState
> {
  constructor(props: BlockErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: unknown): BlockErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error instanceof Error ? error.message : "Unexpected block render error",
    };
  }

  componentDidCatch() {
    // Error is intentionally isolated per block so surrounding sections keep rendering.
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.isEditor) {
      return (
        <div
          role="alert"
          data-block-fallback="editor"
          data-block-type={this.props.blockType}
          className="mx-auto my-4 max-w-4xl rounded-xl border border-amber-300 bg-amber-50 p-5 text-slate-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Block Recovery Mode
              </p>
              <p className="mt-1 text-sm font-medium">
                Block &ldquo;{this.props.blockType}&rdquo;
                {this.props.blockId ? ` (${this.props.blockId})` : ""} could not be
                rendered cleanly.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/50 dark:bg-amber-900/50 dark:text-amber-100 dark:hover:bg-amber-900"
            >
              Reset block
            </button>
          </div>
        </div>
      );
    }

    return (
      <section
        data-block-fallback="public"
        data-block-type={this.props.blockType}
        aria-label={`${this.props.blockType} fallback`}
        className="mx-auto my-3 max-w-5xl rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
      >
        Section temporarily unavailable.
      </section>
    );
  }
}
