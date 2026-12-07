import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import React from 'react';

/** Estilos de scrollbar fina compartidos por el área desplazable de todos los visores. */
export const VIEWER_SCROLL_SX = {
  scrollbarWidth: 'thin',
  scrollbarColor: '#9e9e9e transparent',
  '&::-webkit-scrollbar': { width: '6px', height: '6px' },
  '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
  '&::-webkit-scrollbar-thumb': {
    bgcolor: '#9e9e9e',
    borderRadius: '3px',
    '&:hover': { bgcolor: '#757575' },
  },
} as const;

export type ViewerFrameProps = {
  height?: string;
  /** Panel lateral opcional (por ejemplo, comentarios, metadatos o chat documental). */
  sidePanel?: React.ReactNode;
  children: React.ReactNode;
};

/** Marco exterior común para los visores con soporte opcional de panel lateral responsivo. */
function ViewerFrame({ height, sidePanel, children }: ViewerFrameProps): React.ReactElement {
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        gap: 1.5,
        alignItems: 'stretch',
        height: height ?? '35rem',
      }}
    >
      <Paper
        variant="outlined"
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          overflow: 'hidden',
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </Paper>

      {sidePanel && (
        <Box
          sx={{
            flexShrink: 0,
            position: { xs: 'absolute', md: 'static' },
            inset: { xs: 0, md: 'auto' },
            zIndex: { xs: 1, md: 'auto' },
            bgcolor: 'background.paper',
            borderRadius: 2,
          }}
        >
          {sidePanel}
        </Box>
      )}
    </Box>
  );
}

export default ViewerFrame;
