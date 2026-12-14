'use client';

import FitScreenIcon from '@mui/icons-material/FitScreen';
import SearchIcon from '@mui/icons-material/Search';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';
import IconButton from '@mui/material/IconButton';
import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import { renderAsync } from 'docx-preview';
import React from 'react';

import {
  highlightTintColor,
  usePersistedViewerPreference,
} from '../document-viewer/_viewerHelpers';
import describeFileError from '../document-viewer/describeFileError';
import type { FileIssue } from '../document-viewer/fileIssues';
import { getFileIssueFromStatus } from '../document-viewer/fileIssues';
import nextPaint from '../document-viewer/nextPaint';
import useDomTextSearch, {
  SEARCH_HIGHLIGHT,
  SEARCH_HIGHLIGHT_CURRENT,
  supportsTextHighlight,
} from '../document-viewer/useDomTextSearch';
import useFileDownload from '../document-viewer/useFileDownload';
import ViewerErrorState from '../document-viewer/ViewerErrorState';
import ViewerFrame, { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import ViewerSearchBar from '../document-viewer/ViewerSearchBar';

const ZOOM_STEP = 0.1;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;

function parseZoom(raw: string): number | null {
  const value = Number(raw);

  return Number.isFinite(value) && value >= ZOOM_MIN && value <= ZOOM_MAX ? value : null;
}

export type DocxViewerProps = {
  file: string;
  height?: string;
  /** Panel lateral opcional junto al documento. */
  sidePanel?: React.ReactNode;
  /** Mensajes personalizados por tipo de fallo al obtener el documento. */
  fileIssueMessages?: Partial<Record<FileIssue, string>>;
};

type RenderResult =
  | { data: ArrayBuffer; status: 'done'; pages: number }
  | { data: ArrayBuffer; status: 'error' };

function DocxViewerImpl({
  file,
  height,
  sidePanel,
  fileIssueMessages,
}: DocxViewerProps): React.ReactElement {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const download = useFileDownload(file);
  const [rendered, setRendered] = React.useState<RenderResult | null>(null);
  const [zoom, setZoom] = usePersistedViewerPreference('viewer:docx-zoom', 1, parseZoom);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');

  const { data } = download;

  React.useEffect(() => {
    const container = containerRef.current;
    let cancelled = false;

    if (data && container) {
      nextPaint()
        .then(() =>
          renderAsync(new Blob([data]), container, undefined, {
            ignoreLastRenderedPageBreak: false,
            inWrapper: true,
          }),
        )
        .then(() => {
          if (cancelled) return;
          setRendered({
            data,
            status: 'done',
            pages: container.querySelectorAll('section.docx').length,
          });
        })
        .catch(() => {
          if (!cancelled) setRendered({ data, status: 'error' });
        });
    }

    return () => {
      cancelled = true;
      container?.replaceChildren();
    };
  }, [data]);

  const result = rendered && rendered.data === data ? rendered : null;

  let phase: 'downloading' | 'rendering' | 'done' | 'error' = 'rendering';
  if (download.status === 'error' || result?.status === 'error') {
    phase = 'error';
  } else if (download.status === 'loading') {
    phase = 'downloading';
  } else if (result?.status === 'done') {
    phase = 'done';
  }

  const search = useDomTextSearch(containerRef, query, isSearchOpen && phase === 'done', result);

  const hasError = phase === 'error';
  let errorMessage: string | undefined;
  if (download.error) {
    errorMessage = describeFileError(download.error, fileIssueMessages);
  } else if (hasError) {
    errorMessage =
      'No se pudo interpretar el documento. Puede estar dañado o ser un .doc antiguo; descárgalo para abrirlo en tu equipo.';
  }

  let statusText = 'Cargando…';
  if (hasError) {
    statusText = 'Error al cargar el documento';
  } else if (result?.status === 'done') {
    statusText =
      result.pages > 1 ? `${formatNumber(result.pages)} páginas` : 'Documento Word';
  }

  const isReady = phase === 'done';
  const canSearch = isReady && supportsTextHighlight();
  const hasQuery = query.trim().length >= 2;

  const zoomBy = (delta: number) =>
    setZoom(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((zoom + delta) * 100) / 100)));

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!canSearch) return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      setIsSearchOpen(true);
    }
  };

  let searchSummary = 'Escribe al menos 2 letras';
  if (hasQuery && search.total > 0) {
    searchSummary = `${formatNumber(search.index + 1)} de ${formatNumber(search.total)}${
      search.isTruncated ? '+' : ''
    }`;
  } else if (hasQuery) {
    searchSummary = 'Sin resultados';
  }

  return (
    <ViewerFrame height={height} sidePanel={sidePanel}>
      <GlobalStyles
        styles={{
          [`::highlight(${SEARCH_HIGHLIGHT})`]: {
            backgroundColor: (t: Theme) => highlightTintColor(t, '#ffd500', 0.5),
          },
          [`::highlight(${SEARCH_HIGHLIGHT_CURRENT})`]: {
            backgroundColor: (t: Theme) => highlightTintColor(t, '#ff8c00', 0.7),
          },
        }}
      />

      <Box
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, outline: 'none' }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            px: 2,
            py: 0.75,
            minHeight: 44,
            bgcolor: 'background.paper',
            borderBottom: isSearchOpen && canSearch ? 'none' : '1px solid',
            borderColor: hasError ? 'error.light' : 'divider',
          }}
        >
          <Typography
            variant="body2"
            sx={{ color: hasError ? 'error.main' : 'text.secondary', fontWeight: 500, flex: 1 }}
          >
            {statusText}
          </Typography>

          {canSearch && (
            <Tooltip title="Buscar (Ctrl+F)">
              <IconButton
                size="small"
                color={isSearchOpen ? 'primary' : 'inherit'}
                aria-label="Buscar en el documento"
                aria-pressed={isSearchOpen}
                onClick={() => setIsSearchOpen((open) => !open)}
              >
                <SearchIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Reducir zoom">
            <span>
              <IconButton
                size="small"
                color="inherit"
                aria-label="Reducir zoom"
                disabled={!isReady || zoom <= ZOOM_MIN}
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
              minWidth: 40,
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {Math.round(zoom * 100)}%
          </Typography>
          <Tooltip title="Aumentar zoom">
            <span>
              <IconButton
                size="small"
                color="inherit"
                aria-label="Aumentar zoom"
                disabled={!isReady || zoom >= ZOOM_MAX}
                onClick={() => zoomBy(ZOOM_STEP)}
              >
                <ZoomInIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Tamaño real (100 %)">
            <span>
              <IconButton
                size="small"
                color={zoom === 1 ? 'primary' : 'inherit'}
                aria-label="Tamaño real"
                disabled={!isReady}
                onClick={() => setZoom(1)}
              >
                <FitScreenIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        {isSearchOpen && canSearch && (
          <ViewerSearchBar
            query={query}
            onQueryChange={setQuery}
            summary={searchSummary}
            hasNoResults={hasQuery && search.total === 0}
            hasHits={search.total > 0}
            onStep={search.step}
            onClose={() => setIsSearchOpen(false)}
          />
        )}

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            bgcolor: hasError
              ? (theme) => alpha(theme.palette.error.main, 0.05)
              : 'action.selected',
            ...VIEWER_SCROLL_SX,
            '& .docx-wrapper': { bgcolor: 'transparent', p: 2, zoom },
            '& .docx-wrapper > section.docx': {
              contentVisibility: 'auto',
              containIntrinsicSize: 'auto 1123px',
            },
          }}
        >
          {phase === 'downloading' && (
            <ViewerLoadingState
              kind="docx"
              stage="Descargando el archivo"
              loaded={download.progress.loaded}
              total={download.progress.total}
              downloadUrl={file}
            />
          )}
          {phase === 'rendering' && (
            <ViewerLoadingState kind="docx" stage="Dando formato al documento" downloadUrl={file} />
          )}
          {hasError && (
            <ViewerErrorState
              kind="docx"
              message={errorMessage}
              issue={download.error ? getFileIssueFromStatus(download.error.status) : null}
              onRetry={download.status === 'error' ? download.retry : undefined}
              downloadUrl={file}
            />
          )}
          <div ref={containerRef} style={{ display: phase === 'done' ? 'block' : 'none' }} />
        </Box>
      </Box>
    </ViewerFrame>
  );
}

export default DocxViewerImpl;
