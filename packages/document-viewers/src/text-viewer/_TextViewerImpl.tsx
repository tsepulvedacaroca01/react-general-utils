'use client';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import formatBytes from '@tsepulvedacaroca01/react-utils/number/formatBytes';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

import describeFileError from '../document-viewer/describeFileError';
import type { FileIssue } from '../document-viewer/fileIssues';
import { getFileIssueFromStatus } from '../document-viewer/fileIssues';
import useFileDownload from '../document-viewer/useFileDownload';
import ViewerErrorState from '../document-viewer/ViewerErrorState';
import ViewerFrame, { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';

const MAX_LINES = 5000;

export type TextViewerProps = {
  file: string;
  height?: string;
  /** Panel lateral opcional junto al archivo de texto. */
  sidePanel?: React.ReactNode;
  /** Mensajes personalizados por tipo de fallo al obtener el documento. */
  fileIssueMessages?: Partial<Record<FileIssue, string>>;
};

/** Decodifica un `ArrayBuffer` como UTF-8 estricto o Latin-1 como respaldo para archivos antiguos. */
export function decodeTextBuffer(data: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    return new TextDecoder('latin1').decode(data);
  }
}

function TextViewerImpl({
  file,
  height,
  sidePanel,
  fileIssueMessages,
}: TextViewerProps): React.ReactElement {
  const download = useFileDownload(file);
  const { data } = download;

  const lines = React.useMemo(() => (data ? decodeTextBuffer(data).split(/\r?\n/) : []), [data]);
  const shown = lines.slice(0, MAX_LINES);
  const hasError = download.status === 'error';

  return (
    <ViewerFrame height={height} sidePanel={sidePanel}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 0.75,
          minHeight: 44,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: hasError ? 'error.light' : 'divider',
        }}
      >
        <Typography
          variant="body2"
          sx={{ color: hasError ? 'error.main' : 'text.secondary', fontWeight: 500 }}
        >
          {data
            ? `${formatNumber(lines.length)} línea${lines.length !== 1 ? 's' : ''} · ${formatBytes(data.byteLength)}`
            : hasError
              ? 'Error al cargar el archivo'
              : 'Cargando…'}
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          bgcolor: hasError ? (theme) => alpha(theme.palette.error.main, 0.05) : 'background.paper',
          ...VIEWER_SCROLL_SX,
        }}
      >
        {download.status === 'loading' && (
          <ViewerLoadingState
            kind="text"
            stage="Descargando el archivo"
            loaded={download.progress.loaded}
            total={download.progress.total}
            downloadUrl={file}
          />
        )}
        {download.error && (
          <ViewerErrorState
            kind="text"
            message={describeFileError(download.error, fileIssueMessages)}
            issue={getFileIssueFromStatus(download.error.status)}
            onRetry={download.retry}
            downloadUrl={file}
          />
        )}
        {data && (
          <Box
            component="pre"
            sx={{
              m: 0,
              p: 2,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
              fontSize: '0.78rem',
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              columnGap: 2,
            }}
          >
            {shown.map((line, index) => (
              <React.Fragment key={index}>
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    color: 'text.disabled',
                    textAlign: 'right',
                    userSelect: 'none',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {index + 1}
                </Box>
                <span>{line || ' '}</span>
              </React.Fragment>
            ))}
          </Box>
        )}
        {data && lines.length > MAX_LINES && (
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', p: 1.5, textAlign: 'center' }}
          >
            Mostrando las primeras {formatNumber(MAX_LINES)} líneas de {formatNumber(lines.length)}.
            Descarga el archivo para ver el contenido completo.
          </Typography>
        )}
      </Box>
    </ViewerFrame>
  );
}

export default TextViewerImpl;
