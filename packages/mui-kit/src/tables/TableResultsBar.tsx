import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

export type TableResultsBarProps = {
  count: number;
  isLoading?: boolean;
  /** Sustantivo singular (por defecto `'resultado'`). */
  singular?: string;
  /** Sustantivo plural (por defecto `'resultados'`). */
  plural?: string;
  loadingLabel?: string;
  countTestId?: string;
  /** Indicación secundaria junto al contador. */
  helper?: React.ReactNode;
  /** Controles a la derecha (p. ej. `TableOrdering`, `TableColumnsMenu`). */
  actions?: React.ReactNode;
};

/** Franja de resultados estándar sobre una tabla: contador en vivo a la izquierda y controles a la derecha. */
function TableResultsBar({
  count,
  isLoading = false,
  singular = 'resultado',
  plural = 'resultados',
  loadingLabel = 'Cargando…',
  countTestId,
  helper,
  actions,
}: TableResultsBarProps) {
  return (
    <Box
      sx={{
        px: 2.5,
        py: 1.25,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography
          variant="caption"
          role="status"
          aria-live="polite"
          data-testid={countTestId}
          sx={{ color: 'text.secondary', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}
        >
          {isLoading ? loadingLabel : `${formatNumber(count)} ${count === 1 ? singular : plural}`}
        </Typography>
        {helper && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {helper}
          </Typography>
        )}
      </Stack>
      {actions}
    </Box>
  );
}

export default TableResultsBar;
