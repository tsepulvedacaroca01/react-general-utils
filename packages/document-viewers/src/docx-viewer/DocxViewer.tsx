'use client';

import React from 'react';

import { useClientMounted } from '../document-viewer/_viewerHelpers';
import ViewerErrorBoundary from '../document-viewer/ViewerErrorBoundary';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { DocxViewerProps } from './_DocxViewerImpl';

export type { DocxViewerProps };

const LazyDocxViewerImpl = React.lazy(() => import('./_DocxViewerImpl'));

/** Visor de documentos `.docx` con carga diferida solo-cliente y Error Boundary integrado. */
function DocxViewer(props: DocxViewerProps): React.ReactElement {
  const mounted = useClientMounted();
  const fallback = <ViewerLoadingState kind="docx" stage="Preparando el visor" />;

  return (
    <ViewerErrorBoundary kind="docx" resetKey={props.file} downloadUrl={props.file}>
      {mounted ? (
        <React.Suspense fallback={fallback}>
          <LazyDocxViewerImpl {...props} />
        </React.Suspense>
      ) : (
        fallback
      )}
    </ViewerErrorBoundary>
  );
}

export default DocxViewer;
