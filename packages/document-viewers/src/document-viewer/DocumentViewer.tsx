'use client';

import React from 'react';

import DocxViewer from '../docx-viewer/DocxViewer';
import ExcelViewer from '../excel-viewer/ExcelViewer';
import ImageViewer from '../image-viewer/ImageViewer';
import PDFViewer from '../pdf-viewer/PDFViewer';
import TextViewer from '../text-viewer/TextViewer';
import type { FileIssue } from './fileIssues';
import getPreviewKind from './previewKind';
import ViewerErrorState from './ViewerErrorState';
import type { ViewerKind } from './viewerKinds';

export type DocumentViewerProps = {
  /** URL del archivo a previsualizar. */
  file: string;
  /** Nombre opcional del archivo (usado como respaldo si la URL no tiene extensión). */
  fileName?: string;
  /** Fuerza un tipo de visor específico sin autodetectar por extensión. */
  kind?: ViewerKind;
  height?: string;
  /** Panel lateral opcional (comentarios, metadatos, asistente). */
  sidePanel?: React.ReactNode;
  /** Propiedades específicas del visor PDF (workerSrc, showDownload, pageRequest). */
  pdfProps?: {
    showDownload?: boolean;
    workerSrc?: string;
    pageRequest?: { page: number; key: number };
  };
  /** Elemento alternativo cuando el formato no es compatible. */
  unsupportedFallback?: React.ReactNode;
  /** Mensajes personalizados por tipo de fallo al obtener el documento. */
  fileIssueMessages?: Partial<Record<FileIssue, string>>;
};

/**
 * Enrutador unificado que detecta el formato del documento (`pdf`, `docx`, `excel`, `image`, `text`)
 * y monta de forma diferida el visor correspondiente.
 */
function DocumentViewer({
  file,
  fileName,
  kind,
  height,
  sidePanel,
  pdfProps,
  unsupportedFallback,
  fileIssueMessages,
}: DocumentViewerProps): React.ReactElement {
  const resolvedKind = kind ?? getPreviewKind(file, fileName);

  switch (resolvedKind) {
    case 'pdf':
      return (
        <PDFViewer
          file={file}
          height={height}
          sidePanel={sidePanel}
          fileIssueMessages={fileIssueMessages}
          {...pdfProps}
        />
      );
    case 'docx':
      return (
        <DocxViewer
          file={file}
          height={height}
          sidePanel={sidePanel}
          fileIssueMessages={fileIssueMessages}
        />
      );
    case 'excel':
      return (
        <ExcelViewer
          file={file}
          height={height}
          sidePanel={sidePanel}
          fileIssueMessages={fileIssueMessages}
        />
      );
    case 'image':
      return <ImageViewer file={file} height={height} sidePanel={sidePanel} />;
    case 'text':
      return (
        <TextViewer
          file={file}
          height={height}
          sidePanel={sidePanel}
          fileIssueMessages={fileIssueMessages}
        />
      );
    default:
      if (unsupportedFallback) return <>{unsupportedFallback}</>;

      return (
        <ViewerErrorState
          kind="text"
          message="Este formato de archivo no cuenta con vista previa integrada. Descárgalo para abrirlo en tu equipo."
          downloadUrl={file}
        />
      );
  }
}

export default DocumentViewer;
