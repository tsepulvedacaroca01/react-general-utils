'use client';

import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import FitScreenIcon from '@mui/icons-material/FitScreen';
import SearchIcon from '@mui/icons-material/Search';
import TocIcon from '@mui/icons-material/Toc';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

import ViewerSearchBar from '../document-viewer/ViewerSearchBar';
import type { PdfSearchResult } from './usePdfSearch';

export type PdfToolbarProps = {
  statusText: string;
  hasError: boolean;
  disabled: boolean;
  currentPage: number;
  pageCount: number;
  onGoToPage: (page: number) => void;
  scale: number;
  isFit: boolean;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  hasOutline: boolean;
  isOutlineOpen: boolean;
  onToggleOutline: () => void;
  isSearchOpen: boolean;
  onToggleSearch: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  search: PdfSearchResult;
  searchIndex: number;
  onSearchStep: (direction: 1 | -1) => void;
  downloadUrl?: string;
};

function PageInput({
  currentPage,
  pageCount,
  onGoToPage,
}: Pick<PdfToolbarProps, 'currentPage' | 'pageCount' | 'onGoToPage'>) {
  const [draft, setDraft] = React.useState<string | null>(null);

  function commit() {
    const page = Number(draft);
    if (draft !== null && Number.isInteger(page) && page >= 1 && page <= pageCount) {
      onGoToPage(page);
    }
    setDraft(null);
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Tooltip title="Ir a la página">
        <InputBase
          value={draft ?? String(currentPage)}
          onChange={(event) => setDraft(event.target.value.replace(/\D/g, ''))}
          onFocus={(event) => event.target.select()}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commit();
              (event.target as HTMLInputElement).blur();
            }
            if (event.key === 'Escape') {
              setDraft(null);
              (event.target as HTMLInputElement).blur();
            }
          }}
          inputProps={{
            'aria-label': 'Número de página',
            inputMode: 'numeric',
            style: { textAlign: 'center', padding: '2px 0', width: 36 },
          }}
          sx={{
            fontSize: '0.8125rem',
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
          }}
        />
      </Tooltip>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
        / {formatNumber(pageCount)}
      </Typography>
    </Box>
  );
}

function PdfSearchBar({
  query,
  onQueryChange,
  search,
  searchIndex,
  onSearchStep,
  onClose,
}: Pick<PdfToolbarProps, 'query' | 'onQueryChange' | 'search' | 'searchIndex' | 'onSearchStep'> & {
  onClose: () => void;
}) {
  const hasQuery = query.trim().length >= 2;
  const hasHits = search.total > 0;

  let summary = 'Escribe al menos 2 letras';
  if (hasQuery && hasHits) {
    summary = `${formatNumber(searchIndex + 1)} de ${formatNumber(search.total)}${
      search.isSearching ? '+' : ''
    }`;
  } else if (hasQuery && search.isSearching) {
    summary = `Buscando… ${formatNumber(search.scanned)}/${formatNumber(search.pageCount)} páginas`;
  } else if (hasQuery) {
    summary = 'Sin resultados';
  }

  return (
    <ViewerSearchBar
      query={query}
      onQueryChange={onQueryChange}
      summary={summary}
      hasNoResults={hasQuery && !hasHits && !search.isSearching}
      hasHits={hasHits}
      onStep={onSearchStep}
      onClose={onClose}
      progress={
        hasQuery && search.isSearching && search.pageCount > 0
          ? (search.scanned / search.pageCount) * 100
          : undefined
      }
    />
  );
}

/** Barra de herramientas del visor PDF: índice, salto de página, búsqueda, zoom y descarga. */
function PdfToolbar(props: PdfToolbarProps): React.ReactElement {
  const {
    statusText,
    hasError,
    disabled,
    currentPage,
    pageCount,
    onGoToPage,
    scale,
    isFit,
    canZoomIn,
    canZoomOut,
    onZoomIn,
    onZoomOut,
    onFit,
    hasOutline,
    isOutlineOpen,
    onToggleOutline,
    isSearchOpen,
    onToggleSearch,
    downloadUrl,
  } = props;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: { xs: 1, sm: 2 },
          py: { xs: 0.5, sm: 0.75 },
          bgcolor: 'background.paper',
          borderBottom: isSearchOpen ? 'none' : '1px solid',
          borderColor: hasError ? 'error.light' : 'divider',
          minHeight: 44,
          transition: 'border-color 0.2s',
        }}
      >
        {hasOutline && (
          <Tooltip title={isOutlineOpen ? 'Ocultar el índice' : 'Mostrar el índice'}>
            <IconButton
              size="small"
              color={isOutlineOpen ? 'primary' : 'inherit'}
              aria-label="Índice del documento"
              aria-pressed={isOutlineOpen}
              onClick={onToggleOutline}
            >
              <TocIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {pageCount > 0 && !hasError ? (
            <PageInput currentPage={currentPage} pageCount={pageCount} onGoToPage={onGoToPage} />
          ) : (
            <Typography
              variant="body2"
              sx={{ color: hasError ? 'error.main' : 'text.secondary', fontWeight: 500 }}
            >
              {statusText}
            </Typography>
          )}
        </Box>

        <Tooltip title="Buscar (Ctrl+F)">
          <span>
            <IconButton
              size="small"
              color={isSearchOpen ? 'primary' : 'inherit'}
              aria-label="Buscar en el documento"
              aria-pressed={isSearchOpen}
              disabled={disabled}
              onClick={onToggleSearch}
            >
              <SearchIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Tooltip title="Reducir zoom (−)">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Reducir zoom"
              onClick={onZoomOut}
              disabled={!canZoomOut || disabled}
            >
              <ZoomOutIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Typography
          variant="caption"
          sx={{
            color: disabled ? 'text.disabled' : 'text.secondary',
            display: { xs: 'none', sm: 'block' },
            minWidth: 40,
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {Math.round(scale * 100)}%
        </Typography>

        <Tooltip title="Aumentar zoom (+)">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Aumentar zoom"
              onClick={onZoomIn}
              disabled={!canZoomIn || disabled}
            >
              <ZoomInIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="Ajustar al ancho (0)">
          <span>
            <IconButton
              size="small"
              color={isFit ? 'primary' : 'inherit'}
              aria-label="Ajustar al ancho"
              aria-pressed={isFit}
              onClick={onFit}
              disabled={disabled}
            >
              <FitScreenIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>

        {downloadUrl && (
          <>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <Tooltip title="Descargar PDF">
              <a
                href={downloadUrl}
                download
                style={{ lineHeight: 0 }}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconButton size="small" color="primary" tabIndex={-1} aria-label="Descargar PDF">
                  <DownloadOutlinedIcon fontSize="small" />
                </IconButton>
              </a>
            </Tooltip>
          </>
        )}
      </Box>

      {isSearchOpen && (
        <PdfSearchBar
          query={props.query}
          onQueryChange={props.onQueryChange}
          search={props.search}
          searchIndex={props.searchIndex}
          onSearchStep={props.onSearchStep}
          onClose={onToggleSearch}
        />
      )}
    </>
  );
}

export default PdfToolbar;
