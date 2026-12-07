import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import React from 'react';

import type { FileIssue } from './fileIssues';
import { isFileIssueRecoverable } from './fileIssues';
import type { ViewerKind } from './viewerKinds';
import { VIEWER_KIND_META } from './viewerKinds';

export type ViewerErrorStateLabels = {
  titlePrefix?: string;
  fallbackMessage?: string;
  retry?: string;
  download?: string;
};

export type ViewerErrorStateProps = {
  kind: ViewerKind;
  message?: string;
  onRetry?: () => void;
  downloadUrl?: string;
  issue?: FileIssue | null;
  labels?: ViewerErrorStateLabels;
};

/** Estado de error uniforme para todos los visores con acciones de reintento y descarga directa. */
function ViewerErrorState({
  kind,
  message,
  onRetry,
  downloadUrl,
  issue,
  labels,
}: ViewerErrorStateProps): React.ReactElement {
  const { label } = VIEWER_KIND_META[kind];

  return (
    <Box
      role="alert"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: 8,
        px: 3,
        textAlign: 'center',
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 56, color: 'error.main' }} />
      <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
        {labels?.titlePrefix ?? 'No se pudo abrir el'} {label}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', maxWidth: 380 }}>
        {message ??
          labels?.fallbackMessage ??
          'Verifica que el archivo esté disponible, o intenta descargarlo directamente.'}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
        {onRetry && (
          <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={onRetry}>
            {labels?.retry ?? 'Reintentar'}
          </Button>
        )}
        {downloadUrl && (!issue || isFileIssueRecoverable(issue)) && (
          <Button
            size="small"
            component="a"
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
          >
            {labels?.download ?? 'Descargar archivo'}
          </Button>
        )}
      </Box>
    </Box>
  );
}

export default ViewerErrorState;
