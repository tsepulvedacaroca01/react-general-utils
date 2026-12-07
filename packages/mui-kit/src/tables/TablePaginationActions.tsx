'use client';

import FirstPageIcon from '@mui/icons-material/FirstPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import LastPageIcon from '@mui/icons-material/LastPage';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import React from 'react';

export type TablePaginationActionsProps = {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: React.MouseEvent<HTMLButtonElement>, newPage: number) => void;
  goToTopOnChange?: boolean;
};

/** Botones de paginación con navegación a primera/última página y scroll opcional al inicio. */
function TablePaginationActions({
  count,
  page,
  rowsPerPage,
  onPageChange,
  goToTopOnChange = false,
}: TablePaginationActionsProps): React.ReactElement {
  const theme = useTheme();
  const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1);

  const handlePageChange = (event: React.MouseEvent<HTMLButtonElement>, targetPage: number) => {
    onPageChange(event, targetPage);
    if (goToTopOnChange) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={(e) => handlePageChange(e, 0)}
        disabled={page === 0}
        aria-label="Primera página"
      >
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={(e) => handlePageChange(e, page - 1)}
        disabled={page === 0}
        aria-label="Página anterior"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={(e) => handlePageChange(e, page + 1)}
        disabled={page >= lastPage}
        aria-label="Página siguiente"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={(e) => handlePageChange(e, lastPage)}
        disabled={page >= lastPage}
        aria-label="Última página"
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

type PaginationActionsProps = Omit<TablePaginationActionsProps, 'goToTopOnChange'>;

function PaginationActionsGoToTop(props: PaginationActionsProps) {
  return <TablePaginationActions {...props} goToTopOnChange />;
}

function PaginationActionsPlain(props: PaginationActionsProps) {
  return <TablePaginationActions {...props} />;
}

/** Devuelve una referencia estable de `ActionsComponent` para `TablePagination`. */
export function getPaginationActions(goToTopOnChange: boolean | undefined) {
  return goToTopOnChange ? PaginationActionsGoToTop : PaginationActionsPlain;
}

export default TablePaginationActions;
