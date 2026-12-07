'use client';

import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import React from 'react';

export type ViewerSearchBarProps = {
  query: string;
  onQueryChange: (query: string) => void;
  summary: string;
  hasNoResults: boolean;
  hasHits: boolean;
  onStep: (direction: 1 | -1) => void;
  onClose: () => void;
  progress?: number;
  placeholder?: string;
};

/** Barra de búsqueda «Buscar en el documento» compartida por los visores con navegación ▲ ▼. */
function ViewerSearchBar({
  query,
  onQueryChange,
  summary,
  hasNoResults,
  hasHits,
  onStep,
  onClose,
  progress,
  placeholder = 'Buscar en el documento…',
}: ViewerSearchBarProps): React.ReactElement {
  return (
    <Box sx={{ position: 'relative', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: { xs: 1, sm: 2 }, py: 0.5 }}>
        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        <InputBase
          autoFocus
          fullWidth
          placeholder={placeholder}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              onStep(event.shiftKey ? -1 : 1);
            }
            if (event.key === 'Escape') {
              event.stopPropagation();
              onClose();
            }
          }}
          inputProps={{ 'aria-label': 'Buscar en el documento' }}
          sx={{ fontSize: '0.8125rem', flex: 1 }}
        />
        <Typography
          variant="caption"
          sx={{
            color: hasNoResults ? 'error.main' : 'text.secondary',
            whiteSpace: 'nowrap',
            fontVariantNumeric: 'tabular-nums',
          }}
          aria-live="polite"
        >
          {summary}
        </Typography>
        <Tooltip title="Anterior (Mayús+Enter)">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Resultado anterior"
              disabled={!hasHits}
              onClick={() => onStep(-1)}
            >
              <KeyboardArrowUpIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Siguiente (Enter)">
          <span>
            <IconButton
              size="small"
              color="inherit"
              aria-label="Resultado siguiente"
              disabled={!hasHits}
              onClick={() => onStep(1)}
            >
              <KeyboardArrowDownIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Cerrar búsqueda (Esc)">
          <IconButton size="small" color="inherit" aria-label="Cerrar búsqueda" onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      {progress !== undefined && (
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2 }}
        />
      )}
    </Box>
  );
}

export default ViewerSearchBar;
