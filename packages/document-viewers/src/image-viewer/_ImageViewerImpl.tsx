'use client';

import FitScreenIcon from '@mui/icons-material/FitScreen';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { alpha } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

import ViewerErrorState from '../document-viewer/ViewerErrorState';
import ViewerFrame, { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';

const ZOOM_STEP = 0.25;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;

export type ImageViewerProps = {
  file: string;
  height?: string;
  alt?: string;
  /** Panel lateral opcional junto a la imagen. */
  sidePanel?: React.ReactNode;
};

type LoadState =
  | { file: string; status: 'ready'; width: number; height: number }
  | { file: string; status: 'error' };

function ImageViewerImpl({
  file,
  height,
  alt = 'Vista previa del archivo',
  sidePanel,
}: ImageViewerProps): React.ReactElement {
  const [loaded, setLoaded] = React.useState<LoadState | null>(null);
  const [zoom, setZoom] = React.useState<number | null>(null);
  const [attempt, setAttempt] = React.useState(0);

  const state = loaded && loaded.file === file ? loaded : null;
  const isReady = state?.status === 'ready';
  const hasError = state?.status === 'error';
  const naturalWidth = state?.status === 'ready' ? state.width : 0;

  const zoomBy = (delta: number) => {
    const current = zoom ?? 1;
    setZoom(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((current + delta) * 100) / 100)));
  };

  return (
    <ViewerFrame height={height} sidePanel={sidePanel}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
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
          sx={{
            color: hasError ? 'error.main' : 'text.secondary',
            flex: 1,
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {state?.status === 'ready'
            ? `${formatNumber(state.width)} × ${formatNumber(state.height)} px`
            : hasError
              ? 'Error al cargar la imagen'
              : 'Cargando…'}
        </Typography>
        <Tooltip title="Reducir zoom">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Reducir zoom"
              disabled={!isReady || (zoom ?? 1) <= ZOOM_MIN}
              onClick={() => zoomBy(-ZOOM_STEP)}
            >
              <ZoomOutIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Typography
          variant="caption"
          sx={{
            color: isReady ? 'text.secondary' : 'text.disabled',
            minWidth: 44,
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {zoom === null ? 'Ajustada' : `${Math.round(zoom * 100)}%`}
        </Typography>
        <Tooltip title="Aumentar zoom">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Aumentar zoom"
              disabled={!isReady || (zoom ?? 1) >= ZOOM_MAX}
              onClick={() => zoomBy(ZOOM_STEP)}
            >
              <ZoomInIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Ajustar al área">
          <span>
            <IconButton
              size="small"
              color={zoom === null ? 'primary' : 'inherit'}
              aria-label="Ajustar al área"
              disabled={!isReady}
              onClick={() => setZoom(null)}
            >
              <FitScreenIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          display: 'flex',
          bgcolor: hasError ? (theme) => alpha(theme.palette.error.main, 0.05) : 'action.selected',
          ...VIEWER_SCROLL_SX,
        }}
      >
        {!state && (
          <ViewerLoadingState kind="image" stage="Descargando la imagen" downloadUrl={file} />
        )}
        {hasError && (
          <ViewerErrorState
            kind="image"
            message="No se pudo cargar la imagen. Puede haber sido eliminada, haber expirado su enlace o no ser un formato compatible."
            onRetry={() => {
              setLoaded(null);
              setAttempt((current) => current + 1);
            }}
            downloadUrl={file}
          />
        )}
        <img
          key={attempt}
          src={file}
          alt={alt}
          onLoad={(event) =>
            setLoaded({
              file,
              status: 'ready',
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
          onError={() => setLoaded({ file, status: 'error' })}
          style={{
            display: isReady ? 'block' : 'none',
            margin: 'auto',
            ...(zoom === null
              ? { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }
              : { width: naturalWidth * zoom, maxWidth: 'none', flexShrink: 0 }),
          }}
        />
      </Box>
    </ViewerFrame>
  );
}

export default ImageViewerImpl;
