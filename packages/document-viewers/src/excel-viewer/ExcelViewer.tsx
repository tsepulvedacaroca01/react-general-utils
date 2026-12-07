'use client';

import React from 'react';

import { useClientMounted } from '../document-viewer/_viewerHelpers';
import ViewerErrorBoundary from '../document-viewer/ViewerErrorBoundary';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { ExcelViewerProps } from './_ExcelViewerImpl';

export type { ExcelViewerProps };

const LazyExcelViewerImpl = React.lazy(() => import('./_ExcelViewerImpl'));

/** Visor de planillas `.xlsx` / `.xls` / `.csv` con carga diferida y Error Boundary integrado. */
function ExcelViewer(props: ExcelViewerProps): React.ReactElement {
  const mounted = useClientMounted();
  const fallback = <ViewerLoadingState kind="excel" stage="Preparando el visor" />;

  return (
    <ViewerErrorBoundary kind="excel" resetKey={props.file} downloadUrl={props.file}>
      {mounted ? (
        <React.Suspense fallback={fallback}>
          <LazyExcelViewerImpl {...props} />
        </React.Suspense>
      ) : (
        fallback
      )}
    </ViewerErrorBoundary>
  );
}

export default ExcelViewer;
