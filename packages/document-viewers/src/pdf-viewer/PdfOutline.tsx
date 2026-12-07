import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import React from 'react';

import { VIEWER_SCROLL_SX } from '../document-viewer/ViewerFrame';
import type { OutlineEntry } from './pdfOutlineUtils';

export type PdfOutlineProps = {
  entries: OutlineEntry[];
  onSelect: (entry: OutlineEntry) => void;
};

/** Panel lateral con la tabla de contenidos navegable de un PDF. */
function PdfOutline({ entries, onSelect }: PdfOutlineProps): React.ReactElement {
  return (
    <Box
      component="nav"
      aria-label="Índice del documento"
      sx={{
        width: 220,
        flexShrink: 0,
        overflowY: 'auto',
        borderRight: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        py: 1,
        ...VIEWER_SCROLL_SX,
      }}
    >
      {entries.map((entry, index) => (
        <ButtonBase
          key={`${index}-${entry.title}`}
          onClick={() => onSelect(entry)}
          sx={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            py: 0.5,
            pr: 1.5,
            pl: 1.5 + (entry.level - 1) * 1.5,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontWeight: entry.level === 1 ? 700 : 400,
              lineHeight: 1.3,
            }}
          >
            {entry.title}
          </Typography>
        </ButtonBase>
      ))}
    </Box>
  );
}

export default PdfOutline;
