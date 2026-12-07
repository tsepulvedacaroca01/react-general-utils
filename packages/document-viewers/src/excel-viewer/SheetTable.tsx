'use client';

import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import React from 'react';

export type SheetCell = string | number | boolean | null;

/** Fila con su número original dentro de la hoja (se conserva incluso tras filtrar). */
export type SheetRow = { number: number; cells: SheetCell[] };

const ROWS_PER_CHUNK = 100;
const LETTERS_ROW_HEIGHT = 22;

/** Convierte un índice 0-based en letra de columna estilo hoja de cálculo (`0 -> A`, `26 -> AA`). */
export function columnLetter(index: number): string {
  let name = '';
  let rest = index;

  do {
    name = String.fromCharCode(65 + (rest % 26)) + name;
    rest = Math.floor(rest / 26) - 1;
  } while (rest >= 0);

  return name;
}

const CELL_SX = {
  whiteSpace: 'nowrap',
  maxWidth: 320,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  fontSize: '0.78rem',
  borderRight: '1px solid',
  borderColor: 'divider',
} as const;

const NUMBER_CELL_SX = {
  position: 'sticky',
  left: 0,
  zIndex: 2,
  minWidth: 44,
  textAlign: 'right',
  color: 'text.secondary',
  bgcolor: 'action.hover',
  fontSize: '0.7rem',
  fontVariantNumeric: 'tabular-nums',
  borderRight: '1px solid',
  borderColor: 'divider',
  px: 1,
} as const;

export type SheetTableProps = {
  rows: SheetRow[];
};

/** Tabla incremental por bloques para hojas de cálculo con encabezados y letras de columna fijos. */
function SheetTable({ rows }: SheetTableProps): React.ReactElement {
  const [visibleRows, setVisibleRows] = React.useState(ROWS_PER_CHUNK);
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const hasMore = visibleRows < rows.length;

  React.useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisibleRows((current) => current + ROWS_PER_CHUNK);
      },
      { rootMargin: '400px 0px' },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [hasMore, visibleRows]);

  const [header, ...body] = rows.slice(0, visibleRows);
  const columnCount = Math.max(...rows.slice(0, visibleRows).map((row) => row.cells.length), 0);

  return (
    <TableContainer>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell
              sx={{ ...NUMBER_CELL_SX, zIndex: 3, height: LETTERS_ROW_HEIGHT, py: 0 }}
              aria-hidden
            />
            {Array.from({ length: columnCount }, (_, columnIndex) => (
              <TableCell
                key={columnLetter(columnIndex)}
                aria-hidden
                sx={{
                  ...CELL_SX,
                  height: LETTERS_ROW_HEIGHT,
                  py: 0,
                  textAlign: 'center',
                  color: 'text.secondary',
                  bgcolor: 'action.hover',
                  fontSize: '0.7rem',
                }}
              >
                {columnLetter(columnIndex)}
              </TableCell>
            ))}
          </TableRow>
          {header && (
            <TableRow>
              <TableCell sx={{ ...NUMBER_CELL_SX, zIndex: 3, top: LETTERS_ROW_HEIGHT }}>
                {header.number}
              </TableCell>
              {header.cells.map((cell, cellIndex) => (
                <TableCell
                  key={cellIndex}
                  sx={{
                    ...CELL_SX,
                    top: LETTERS_ROW_HEIGHT,
                    fontWeight: 700,
                    bgcolor: 'action.hover',
                  }}
                >
                  {cell != null ? String(cell) : ''}
                </TableCell>
              ))}
            </TableRow>
          )}
        </TableHead>
        <TableBody>
          {body.map((row) => (
            <TableRow
              key={row.number}
              sx={{ '&:nth-of-type(even)': { bgcolor: 'background.default' } }}
            >
              <TableCell sx={NUMBER_CELL_SX}>{row.number}</TableCell>
              {row.cells.map((cell, cellIndex) => (
                <TableCell key={cellIndex} sx={CELL_SX}>
                  {cell != null ? String(cell) : ''}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {hasMore && <Box ref={sentinelRef} sx={{ height: 1 }} />}
    </TableContainer>
  );
}

export default SheetTable;
