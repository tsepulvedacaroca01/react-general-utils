'use client';

import React from 'react';

import { useClientMounted } from '../document-viewer/_viewerHelpers';
import ViewerErrorBoundary from '../document-viewer/ViewerErrorBoundary';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { TextViewerProps } from './_TextViewerImpl';

export type { TextViewerProps };

const LazyTextViewerImpl = React.lazy(() => import('./_TextViewerImpl'));

/** Visor de archivos de texto plano (`.txt`, `.log`, `.md`, `.json`, `.xml`) con numeración de líneas. */
function TextViewer(props: TextViewerProps): React.ReactElement {
  const mounted = useClientMounted();
  const fallback = <ViewerLoadingState kind="text" stage="Preparando el visor" />;

  return (
    <ViewerErrorBoundary kind="text" resetKey={props.file} downloadUrl={props.file}>
      {mounted ? (
        <React.Suspense fallback={fallback}>
          <LazyTextViewerImpl {...props} />
        </React.Suspense>
      ) : (
        fallback
      )}
    </ViewerErrorBoundary>
  );
}

export default TextViewer;
