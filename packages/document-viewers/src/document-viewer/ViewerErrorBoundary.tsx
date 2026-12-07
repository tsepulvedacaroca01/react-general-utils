'use client';

import React from 'react';

import ViewerErrorState from './ViewerErrorState';
import type { ViewerKind } from './viewerKinds';

export type ViewerErrorBoundaryProps = {
  kind: ViewerKind;
  children: React.ReactNode;
  /** Clave del archivo mostrado: cambiarla limpia automáticamente un error previo. */
  resetKey?: string;
  downloadUrl?: string;
  onError?: (error: Error) => void;
};

type ViewerErrorBoundaryState = { error: Error | null; resetKey?: string; attempt: number };

/**
 * Error Boundary dedicado a aislar fallos de renderizado o carga diferida de chunks en visores
 * sin derribar el resto de la pantalla ni el modal contenedor.
 */
export default class ViewerErrorBoundary extends React.Component<
  ViewerErrorBoundaryProps,
  ViewerErrorBoundaryState
> {
  state: ViewerErrorBoundaryState = { error: null, resetKey: this.props.resetKey, attempt: 0 };

  static getDerivedStateFromError(error: Error): Partial<ViewerErrorBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(
    props: ViewerErrorBoundaryProps,
    state: ViewerErrorBoundaryState,
  ): Partial<ViewerErrorBoundaryState> | null {
    if (props.resetKey !== state.resetKey) {
      return { error: null, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error: Error): void {
    this.props.onError?.(error);
  }

  handleRetry = (): void => {
    this.setState((state) => ({ error: null, attempt: state.attempt + 1 }));
  };

  render(): React.ReactNode {
    const { error, attempt } = this.state;
    const { kind, children, downloadUrl } = this.props;

    if (error) {
      return <ViewerErrorState kind={kind} onRetry={this.handleRetry} downloadUrl={downloadUrl} />;
    }

    return <React.Fragment key={attempt}>{children}</React.Fragment>;
  }
}
