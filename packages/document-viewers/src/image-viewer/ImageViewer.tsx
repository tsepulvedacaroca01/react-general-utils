'use client';

import React from 'react';

import { useClientMounted } from '../document-viewer/_viewerHelpers';
import ViewerErrorBoundary from '../document-viewer/ViewerErrorBoundary';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { ImageViewerProps } from './_ImageViewerImpl';

export type { ImageViewerProps };

const LazyImageViewerImpl = React.lazy(() => import('./_ImageViewerImpl'));

/** Visor de imágenes con zoom, ajuste al contenedor, carga diferida y Error Boundary. */
function ImageViewer(props: ImageViewerProps): React.ReactElement {
  const mounted = useClientMounted();
  const fallback = <ViewerLoadingState kind="image" stage="Preparando el visor" />;

  return (
    <ViewerErrorBoundary kind="image" resetKey={props.file} downloadUrl={props.file}>
      {mounted ? (
        <React.Suspense fallback={fallback}>
          <LazyImageViewerImpl {...props} />
        </React.Suspense>
      ) : (
        fallback
      )}
    </ViewerErrorBoundary>
  );
}

export default ImageViewer;
