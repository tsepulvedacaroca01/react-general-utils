import Box from '@mui/material/Box';
import type React from 'react';

export type ReadableWidthProps = {
  children: React.ReactNode;
  /** Ancho máximo en píxeles (por defecto `720`). */
  maxWidth?: number;
  testId?: string;
};

/** Centra un bloque y limita su ancho para facilitar la lectura de tablas o tarjetas clave-valor. */
function ReadableWidth({ children, maxWidth = 720, testId }: ReadableWidthProps) {
  return (
    <Box data-testid={testId} sx={{ width: '100%', maxWidth, mx: 'auto', alignSelf: 'center' }}>
      {children}
    </Box>
  );
}

export default ReadableWidth;
