'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import formatBytes from '@tsepulvedacaroca01/react-utils/number/formatBytes';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

import type { ViewerKind } from './viewerKinds';
import { VIEWER_KIND_META } from './viewerKinds';

const SLOW_AFTER_MS = 8000;

export type ViewerLoadingStateProps = {
  kind: ViewerKind;
  /** Etapa actual («Descargando el archivo», «Dando formato al documento»…). */
  stage: string;
  loaded?: number;
  total?: number | null;
  downloadUrl?: string;
};

/** Estado de carga progresivo con barra determinada/indeterminada y aviso de descarga lenta. */
function ViewerLoadingState({
  kind,
  stage,
  loaded,
  total,
  downloadUrl,
}: ViewerLoadingStateProps): React.ReactElement {
  const { label, Icon, color } = VIEWER_KIND_META[kind];
  const [isSlow, setIsSlow] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const hasTotal = typeof total === 'number' && total > 0 && typeof loaded === 'number';
  const percent = hasTotal ? Math.min(100, Math.round((loaded / total) * 100)) : null;

  return (
    <Box
      role="status"
      aria-live="polite"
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
      <Box
        sx={(theme) => ({
          width: 64,
          height: 64,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(theme.palette[color].main, 0.1),
          color: `${color}.main`,
          '@keyframes viewerPulse': {
            '0%, 100%': { opacity: 1 },
            '50%': { opacity: 0.45 },
          },
          animation: 'viewerPulse 1.6s ease-in-out infinite',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        })}
      >
        <Icon sx={{ fontSize: 34 }} />
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Cargando {label}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {stage}…
        </Typography>
      </Box>

      <Box sx={{ width: '100%', maxWidth: 320 }}>
        <LinearProgress
          variant={percent === null ? 'indeterminate' : 'determinate'}
          value={percent ?? 0}
          color={color}
          sx={{ height: 6, borderRadius: 3 }}
        />
        {hasTotal && (
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: 'block',
              mt: 0.75,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatBytes(loaded)} de {formatBytes(total)} · {formatNumber(percent ?? 0)} %
          </Typography>
        )}
        {!hasTotal && typeof loaded === 'number' && loaded > 0 && (
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: 'block',
              mt: 0.75,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatBytes(loaded)} descargados
          </Typography>
        )}
      </Box>

      {isSlow && (
        <Typography variant="caption" sx={{ color: 'text.secondary', maxWidth: 360 }}>
          Este archivo es pesado y tarda más de lo normal en abrirse.
          {downloadUrl ? ' Si prefieres, puedes descargarlo y verlo en tu equipo.' : ''}
        </Typography>
      )}
      {isSlow && downloadUrl && (
        <Button
          size="small"
          component="a"
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          download
        >
          Descargar archivo
        </Button>
      )}
    </Box>
  );
}

export default ViewerLoadingState;
