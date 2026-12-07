'use client';

import React from 'react';

import { useClientMounted } from '../document-viewer/_viewerHelpers';
import ViewerErrorBoundary from '../document-viewer/ViewerErrorBoundary';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { PDFViewerProps } from './_PDFViewerImpl';

export type { PDFViewerProps };

const LazyPDFViewerImpl = React.lazy(() => import('./_PDFViewerImpl'));

/** Visor PDF perezoso (solo cliente, seguro para SSR) con índice, búsqueda, zoom y Error Boundary. */
function PDFViewer(props: PDFViewerProps): React.ReactElement {
  const mounted = useClientMounted();
  const downloadUrl = typeof props.file === 'string' ? props.file : undefined;
  const fallback = <ViewerLoadingState kind="pdf" stage="Preparando el visor" />;

  return (
    <ViewerErrorBoundary kind="pdf" resetKey={downloadUrl} downloadUrl={downloadUrl}>
      {mounted ? (
        <React.Suspense fallback={fallback}>
          <LazyPDFViewerImpl {...props} />
        </React.Suspense>
      ) : (
        fallback
      )}
    </ViewerErrorBoundary>
  );
}

export default PDFViewer;
