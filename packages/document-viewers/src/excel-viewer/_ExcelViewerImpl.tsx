'use client';

import * as XLSX from '@e965/xlsx';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import foldText from '@tsepulvedacaroca01/react-utils/string/foldText';
import React from 'react';

import describeFileError from '../document-viewer/describeFileError';
import type { FileIssue } from '../document-viewer/fileIssues';
import { getFileIssueFromStatus } from '../document-viewer/fileIssues';
import nextPaint from '../document-viewer/nextPaint';
import useFileDownload from '../document-viewer/useFileDownload';
import ViewerErrorState from '../document-viewer/ViewerErrorState';
import ViewerFrame, { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import ViewerLoadingState from '../document-viewer/ViewerLoadingState';
import type { SheetCell, SheetRow } from './SheetTable';
import SheetTable from './SheetTable';

const MAX_ROWS = 500;
const MAX_COLS = 40;

export type ExcelViewerProps = {
  /** URL del archivo `.xlsx`, `.xls` o `.csv`. */
  file: string;
  height?: string;
  /** Panel lateral opcional junto a la planilla. */
  sidePanel?: React.ReactNode;
  /** Mensajes personalizados por tipo de fallo al obtener el documento. */
  fileIssueMessages?: Partial<Record<FileIssue, string>>;
};

type SheetInfo = { name: string; totalRows: number; totalCols: number };

type ParseResult =
  | { data: ArrayBuffer; status: 'done'; workbook: XLSX.WorkBook; sheets: SheetInfo[] }
  | { data: ArrayBuffer; status: 'error'; message: string };

/** Traduce un error de parseo de planilla a un mensaje claro para el usuario. */
export function describeExcelParseError(error: unknown): string {
  const text = error instanceof Error ? error.message : '';

  if (/password|encrypt/i.test(text)) {
    return 'La planilla está protegida con contraseña, así que no se puede previsualizar. Descárgala para abrirla en tu equipo.';
  }

  return 'No se pudo interpretar la planilla. Puede estar dañada o tener un formato no compatible; descárgala para abrirla en tu equipo.';
}

function ExcelViewerImpl({
  file,
  height,
  sidePanel,
  fileIssueMessages,
}: ExcelViewerProps): React.ReactElement {
  const download = useFileDownload(file);
  const [parsed, setParsed] = React.useState<ParseResult | null>(null);
  const [activeSheet, setActiveSheet] = React.useState(0);
  const [filter, setFilter] = React.useState('');

  const { data } = download;

  React.useEffect(() => {
    let cancelled = false;

    if (data) {
      nextPaint()
        .then(() => {
          const workbook = XLSX.read(data, {
            type: 'array',
            dense: true,
            sheetRows: MAX_ROWS + 1,
            cellDates: true,
            cellFormula: false,
            cellHTML: false,
            cellNF: false,
            cellStyles: false,
          });

          const sheets: SheetInfo[] = workbook.SheetNames.map((name) => {
            const sheet = workbook.Sheets[name];
            const ref = (sheet['!fullref'] as string | undefined) ?? sheet['!ref'];
            const range = ref ? XLSX.utils.decode_range(ref) : null;

            return {
              name,
              totalRows: range ? range.e.r - range.s.r + 1 : 0,
              totalCols: range ? range.e.c - range.s.c + 1 : 0,
            };
          });

          if (!cancelled) {
            setParsed({ data, status: 'done', workbook, sheets });
            setActiveSheet(0);
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setParsed({ data, status: 'error', message: describeExcelParseError(error) });
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [data]);

  const result = parsed && parsed.data === data ? parsed : null;

  const sheetRows = React.useMemo<SheetRow[]>(() => {
    if (result?.status !== 'done') return [];

    const sheetName = result.sheets[activeSheet]?.name;
    if (!sheetName) return [];

    return XLSX.utils
      .sheet_to_json<SheetCell[]>(result.workbook.Sheets[sheetName], {
        header: 1,
        defval: null,
        raw: false,
        dateNF: 'dd-mm-yyyy',
      })
      .slice(0, MAX_ROWS)
      .map((row, index) => ({ number: index + 1, cells: row.slice(0, MAX_COLS) }));
  }, [result, activeSheet]);

  const needle = foldText(filter.trim());
  const rows = React.useMemo<SheetRow[]>(() => {
    if (!needle || sheetRows.length === 0) return sheetRows;

    const [header, ...body] = sheetRows;

    return [
      header,
      ...body.filter((row) =>
        row.cells.some((cell) => cell != null && foldText(String(cell)).includes(needle)),
      ),
    ];
  }, [sheetRows, needle]);

  let phase: 'downloading' | 'parsing' | 'done' | 'error' = 'parsing';
  if (download.status === 'error' || result?.status === 'error') {
    phase = 'error';
  } else if (download.status === 'loading') {
    phase = 'downloading';
  } else if (result?.status === 'done') {
    phase = 'done';
  }

  const hasError = phase === 'error';
  let errorMessage: string | undefined;
  if (download.error) {
    errorMessage = describeFileError(download.error, fileIssueMessages);
  } else if (result?.status === 'error') {
    errorMessage = result.message;
  }

  const sheets = result?.status === 'done' ? result.sheets : [];
  const currentSheet = sheets[activeSheet];

  return (
    <ViewerFrame height={height} sidePanel={sidePanel}>
      {sheets.length > 0 && (
        <Tabs
          value={activeSheet}
          onChange={(_, value: number) => {
            setActiveSheet(value);
            setFilter('');
          }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 40,
            borderBottom: '1px solid',
            borderColor: 'divider',
            '& .MuiTab-root': { minHeight: 40, textTransform: 'none' },
          }}
        >
          {sheets.map((sheet) => (
            <Tab key={sheet.name} label={sheet.name} />
          ))}
        </Tabs>
      )}

      {phase === 'done' && currentSheet && sheetRows.length > 1 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            px: 2,
            py: 0.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          <InputBase
            fullWidth
            placeholder="Filtrar filas…"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            inputProps={{ 'aria-label': 'Filtrar filas de la hoja' }}
            sx={{ fontSize: '0.8125rem' }}
          />
          {needle && (
            <Typography
              variant="caption"
              sx={{
                color: rows.length <= 1 ? 'error.main' : 'text.secondary',
                whiteSpace: 'nowrap',
                fontVariantNumeric: 'tabular-nums',
              }}
              aria-live="polite"
            >
              {rows.length <= 1
                ? 'Sin coincidencias'
                : `${formatNumber(rows.length - 1)} de ${formatNumber(sheetRows.length - 1)} filas`}
            </Typography>
          )}
        </Box>
      )}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          bgcolor: hasError
            ? (theme) => alpha(theme.palette.error.main, 0.05)
            : 'background.paper',
          ...VIEWER_SCROLL_SX,
        }}
      >
        {phase === 'downloading' && (
          <ViewerLoadingState
            kind="excel"
            stage="Descargando el archivo"
            loaded={download.progress.loaded}
            total={download.progress.total}
            downloadUrl={file}
          />
        )}
        {phase === 'parsing' && (
          <ViewerLoadingState kind="excel" stage="Leyendo las hojas" downloadUrl={file} />
        )}
        {hasError && (
          <ViewerErrorState
            kind="excel"
            message={errorMessage}
            issue={download.error ? getFileIssueFromStatus(download.error.status) : null}
            onRetry={download.status === 'error' ? download.retry : undefined}
            downloadUrl={file}
          />
        )}

        {phase === 'done' && currentSheet && rows.length > 0 && (
          <SheetTable key={`${currentSheet.name}:${needle}`} rows={rows} />
        )}
        {phase === 'done' && currentSheet && sheetRows.length === 0 && (
          <Typography variant="body2" sx={{ color: 'text.secondary', p: 4, textAlign: 'center' }}>
            Esta hoja está vacía.
          </Typography>
        )}
      </Box>

      {phase === 'done' && currentSheet && (
        <Box
          sx={{
            px: 2,
            py: 0.75,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {formatNumber(currentSheet.totalRows)} fila{currentSheet.totalRows !== 1 ? 's' : ''} ·{' '}
            {formatNumber(currentSheet.totalCols)} columna{currentSheet.totalCols !== 1 ? 's' : ''}
            {currentSheet.totalRows > MAX_ROWS &&
              ` · Mostrando las primeras ${formatNumber(MAX_ROWS)} filas. Descarga el archivo para ver el contenido completo.`}
            {currentSheet.totalCols > MAX_COLS &&
              ` · Mostrando las primeras ${formatNumber(MAX_COLS)} columnas.`}
          </Typography>
        </Box>
      )}
    </ViewerFrame>
  );
}

export default ExcelViewerImpl;
