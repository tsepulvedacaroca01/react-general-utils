import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import React from 'react';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type AutosaveStatusLabels = {
  saving?: string;
  saved?: string;
  error?: string;
};

export type AutosaveStatusLabelProps = {
  status: AutosaveStatus;
  labels?: AutosaveStatusLabels;
};

const DEFAULT_LABELS: Required<AutosaveStatusLabels> = {
  saving: 'Guardando…',
  saved: 'Guardado',
  error: 'No se pudo guardar',
};

const STATUS_STYLE: Record<
  Exclude<AutosaveStatus, 'idle'>,
  { icon: React.ReactElement; color: string }
> = {
  saving: {
    icon: <CircularProgress size={11} sx={{ color: 'text.disabled' }} />,
    color: 'text.secondary',
  },
  saved: {
    icon: <CheckCircleOutlineIcon sx={{ fontSize: 13 }} />,
    color: 'success.main',
  },
  error: {
    icon: <ErrorOutlineIcon sx={{ fontSize: 13 }} />,
    color: 'error.main',
  },
};

/** Indicador compacto de estado de autoguardado (`saving` / `saved` / `error`). */
function AutosaveStatusLabel({
  status,
  labels,
}: AutosaveStatusLabelProps): React.ReactElement | null {
  if (status === 'idle') return null;

  const { icon, color } = STATUS_STYLE[status];
  const label = labels?.[status] ?? DEFAULT_LABELS[status];

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color }}>
      {icon}
      <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'inherit' }}>
        {label}
      </Typography>
    </Box>
  );
}

export default AutosaveStatusLabel;
